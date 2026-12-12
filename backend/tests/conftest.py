"""Shared pytest fixtures for API tests."""
from datetime import timedelta
import pytest
from django.utils import timezone
from rest_framework.test import APIClient

from accounts.models import User
from accounts.services import AuthService


@pytest.fixture
def api_client() -> APIClient:
    return APIClient()


@pytest.fixture
def create_user(db):
    def _create_user(
        email: str = "user@example.com",
        name: str = "Regular User",
        password: str = "Password123!",
        role: str = User.Role.USER,
    ) -> User:
        if role == User.Role.ADMIN:
            user, _ = AuthService.seed_admin(name=name, email=email, password=password)
            return user
        return User.objects.create_user(email=email, name=name, password=password, role=role)

    return _create_user


@pytest.fixture
def auth_client(create_user):
    def _auth_client(
        email: str = "user@example.com",
        name: str = "Regular User",
        password: str = "Password123!",
        role: str = User.Role.USER,
    ) -> tuple[APIClient, User]:
        user = create_user(email=email, name=name, password=password, role=role)
        client = APIClient()
        result = AuthService.login_user(email=user.email, password=password)
        client.credentials(HTTP_AUTHORIZATION=f"Bearer {result.token}")
        return client, user

    return _auth_client


@pytest.fixture
def future_iso():
    def _future(days: int = 5) -> str:
        return (timezone.now() + timedelta(days=days)).replace(microsecond=0).isoformat()

    return _future


@pytest.fixture
def past_iso():
    def _past(days: int = 2) -> str:
        return (timezone.now() - timedelta(days=days)).replace(microsecond=0).isoformat()

    return _past
