from django.db import models
from django.contrib.auth.models import User

DIFFICULTIES = [('easy', 'Easy'), ('medium', 'Medium'), ('hard', 'Hard')]
OPTIONS = [('a', 'A'), ('b', 'B'), ('c', 'C'), ('d', 'D')]


class Question(models.Model):
    text = models.TextField()
    option_a = models.CharField(max_length=255)
    option_b = models.CharField(max_length=255)
    option_c = models.CharField(max_length=255)
    option_d = models.CharField(max_length=255)
    correct_option = models.CharField(max_length=1, choices=OPTIONS)
    difficulty = models.CharField(max_length=10, choices=DIFFICULTIES)

    def __str__(self):
        return f"[{self.difficulty}] {self.text[:50]}"


class QuizAttempt(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='attempts')
    difficulty = models.CharField(max_length=10, choices=DIFFICULTIES)
    started_at = models.DateTimeField(auto_now_add=True)
    deadline = models.DateTimeField()
    submitted = models.BooleanField(default=False)
    submitted_at = models.DateTimeField(null=True, blank=True)
    questions = models.ManyToManyField(Question)
    answers = models.JSONField(default=dict, blank=True)
    total = models.IntegerField(default=0)
    correct = models.IntegerField(default=0)
    incorrect = models.IntegerField(default=0)
    unanswered = models.IntegerField(default=0)
    percentage = models.FloatField(default=0)

    def __str__(self):
        return f"{self.user.username} - {self.difficulty} - {self.percentage}%"