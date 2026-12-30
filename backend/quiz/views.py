from rest_framework import generics
from rest_framework.permissions import AllowAny
from .serializers import RegisterSerializer
from datetime import timedelta
from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Question, QuizAttempt
from .serializers import QuestionSerializer
from django.db import transaction
from django.db.models import Max


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


TIME_LIMITS = {'easy': 15, 'medium': 10, 'hard': 5}  # minutes


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def start_quiz(request):
    difficulty = request.query_params.get('difficulty', '').lower()
    if difficulty not in TIME_LIMITS:
        return Response({'error': 'difficulty must be easy, medium or hard'}, status=400)

    questions = list(Question.objects.filter(difficulty=difficulty).order_by('?')[:10])
    if len(questions) < 10:
        return Response({'error': f'Not enough {difficulty} questions (need 10).'}, status=400)

    minutes = TIME_LIMITS[difficulty]
    attempt = QuizAttempt.objects.create(
        user=request.user,
        difficulty=difficulty,
        deadline=timezone.now() + timedelta(minutes=minutes),
    )
    attempt.questions.set(questions)

    return Response({
        'attempt_id': attempt.id,
        'difficulty': difficulty,
        'duration_seconds': minutes * 60,
        'deadline': attempt.deadline,
        'questions': QuestionSerializer(questions, many=True).data,
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def submit_quiz(request):
    attempt_id = request.data.get('attempt_id')
    answers = request.data.get('answers', {})  # e.g. {"12": "b", "15": "a"}

    if not isinstance(answers, dict):
        return Response({'error': 'answers must be an object'}, status=400)

    with transaction.atomic():
        try:
            attempt = QuizAttempt.objects.select_for_update().get(
                id=attempt_id, user=request.user)
        except (QuizAttempt.DoesNotExist, ValueError, TypeError):
            return Response({'error': 'Attempt not found'}, status=404)

        if attempt.submitted:
            return Response({'error': 'Already submitted'}, status=400)

        now = timezone.now()
        # 5-second grace period for network delay on auto-submit
        if now > attempt.deadline + timedelta(seconds=5):
            attempt.submitted = True
            attempt.submitted_at = now
            attempt.total = 10
            attempt.unanswered = 10
            attempt.save()
            return Response({'error': 'Time is up. Submission rejected.'}, status=400)

        questions = list(attempt.questions.all())
        valid_ids = {str(q.id) for q in questions}

        clean = {}
        correct = incorrect = 0
        for q in questions:
            given = str(answers.get(str(q.id), '')).lower()
            if given not in ('a', 'b', 'c', 'd'):
                continue  # unanswered
            clean[str(q.id)] = given
            if given == q.correct_option:
                correct += 1
            else:
                incorrect += 1

        total = len(questions)
        unanswered = total - correct - incorrect

        attempt.answers = clean
        attempt.submitted = True
        attempt.submitted_at = now
        attempt.total = total
        attempt.correct = correct
        attempt.incorrect = incorrect
        attempt.unanswered = unanswered
        attempt.percentage = round(correct / total * 100, 1)
        attempt.save()

        review = [{
        'id': q.id,
        'text': q.text,
        'options': {'a': q.option_a, 'b': q.option_b, 'c': q.option_c, 'd': q.option_d},
        'your_answer': clean.get(str(q.id)),   # None if unanswered
        'correct_answer': q.correct_option,
    } for q in questions]

    return Response({
        'attempt_id': attempt.id,
        'difficulty': attempt.difficulty,
        'total': total,
        'correct': correct,
        'incorrect': incorrect,
        'unanswered': unanswered,
        'score': correct,
        'percentage': attempt.percentage,
        'review': review,
    })



@api_view(['GET'])
@permission_classes([IsAuthenticated])
def quiz_history(request):
    attempts = QuizAttempt.objects.filter(
        user=request.user, submitted=True).order_by('-submitted_at')
    data = [{
        'id': a.id,
        'difficulty': a.difficulty,
        'score': a.correct,
        'total': a.total,
        'percentage': a.percentage,
        'date': a.submitted_at,
    } for a in attempts]
    return Response(data)


@api_view(['GET'])
@permission_classes([AllowAny])
def leaderboard(request):
    # Each user's best percentage, top 10
    rows = (QuizAttempt.objects.filter(submitted=True)
            .values('user__username')
            .annotate(best=Max('percentage'))
            .order_by('-best')[:10])
    data = [{'rank': i + 1, 'username': r['user__username'], 'best_percentage': r['best']}
            for i, r in enumerate(rows)]
    return Response(data)