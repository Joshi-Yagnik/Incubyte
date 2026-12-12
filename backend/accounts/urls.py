"""URL routing for authentication endpoints."""
from django.urls import re_path
from accounts.views import LoginView, RegisterView

urlpatterns = [
    re_path(r"^register/?$", RegisterView.as_view(), name="auth-register"),
    re_path(r"^login/?$", LoginView.as_view(), name="auth-login"),
]
