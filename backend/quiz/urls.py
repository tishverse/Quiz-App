from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import RegisterView, leaderboard, quiz_history, start_quiz, submit_quiz

urlpatterns = [
    path('register/', RegisterView.as_view()),
    path('token/', TokenObtainPairView.as_view()),
    path('token/refresh/', TokenRefreshView.as_view()),
    path('quiz/start/', start_quiz),
    path('quiz/submit/', submit_quiz),
    path('quiz/history/', quiz_history),
    path('leaderboard/', leaderboard),
]