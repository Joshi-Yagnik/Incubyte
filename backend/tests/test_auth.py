"""TDD tests for user registration, login, JWT authentication, and admin seeding."""
import pytest
from django.contrib.auth import get_user_model
from django.core.management import call_command
from rest_framework.test import APIClient


@pytest.mark.django_db
class TestUserAuthentication:
    def setup_method(self) -> None:
        self.client = APIClient()

    def test_register_creates_user_and_returns_jwt(self) -> None:
        response = self.client.post(
            "/api/auth/register",
            {
                "name": "Alice Tester",
                "email": "Alice@Example.com",
                "password": "Password123!",
            },
            format="json",
        )

        assert response.status_code == 201
        data = response.json()
        assert "token" in data and isinstance(data["token"], str) and len(data["token"]) > 20
        assert data["user"]["name"] == "Alice Tester"
        assert data["user"]["email"] == "alice@example.com"
        assert data["user"]["role"] == "user"

        User = get_user_model()
        user = User.objects.get(email="alice@example.com")
        assert user.check_password("Password123!")
        assert user.password != "Password123!"

    def test_register_cannot_self_assign_admin_role(self) -> None:
        response = self.client.post(
            "/api/auth/register",
            {
                "name": "Sneaky User",
                "email": "sneaky@example.com",
                "password": "Password123!",
                "role": "admin",
            },
            format="json",
        )

        assert response.status_code == 201
        assert response.json()["user"]["role"] == "user"

    def test_register_rejects_duplicate_email(self) -> None:
        payload = {
            "name": "Bob",
            "email": "bob@example.com",
            "password": "Password123!",
        }
        first = self.client.post("/api/auth/register", payload, format="json")
        assert first.status_code == 201

        second = self.client.post(
            "/api/auth/register",
            {"name": "Bob Two", "email": "BOB@example.com", "password": "Password123!"},
            format="json",
        )
        assert second.status_code == 409
        assert "error" in second.json()

    def test_register_rejects_invalid_or_missing_fields(self) -> None:
        response = self.client.post(
            "/api/auth/register",
            {"name": "", "email": "not-an-email", "password": "123"},
            format="json",
        )
        assert response.status_code == 400
        assert "error" in response.json()

    def test_login_returns_jwt_for_valid_credentials(self) -> None:
        self.client.post(
            "/api/auth/register",
            {
                "name": "Charlie",
                "email": "charlie@example.com",
                "password": "Password123!",
            },
            format="json",
        )

        response = self.client.post(
            "/api/auth/login",
            {"email": "CHARLIE@example.com", "password": "Password123!"},
            format="json",
        )

        assert response.status_code == 200
        data = response.json()
        assert "token" in data and len(data["token"]) > 20
        assert data["user"]["email"] == "charlie@example.com"
        assert data["user"]["role"] == "user"

    def test_login_rejects_wrong_password_or_unknown_email(self) -> None:
        self.client.post(
            "/api/auth/register",
            {
                "name": "Dana",
                "email": "dana@example.com",
                "password": "Password123!",
            },
            format="json",
        )

        wrong_pw = self.client.post(
            "/api/auth/login",
            {"email": "dana@example.com", "password": "WrongPassword!"},
            format="json",
        )
        assert wrong_pw.status_code == 401
        assert "error" in wrong_pw.json()

        unknown = self.client.post(
            "/api/auth/login",
            {"email": "nobody@example.com", "password": "Password123!"},
            format="json",
        )
        assert unknown.status_code == 401
        assert "error" in unknown.json()

    def test_seed_admin_creates_admin_idempotently_and_allows_login(self) -> None:
        call_command("seed_admin")
        call_command("seed_admin")

        User = get_user_model()
        admins = User.objects.filter(role="admin")
        assert admins.count() == 1
        admin_user = admins.first()
        assert admin_user is not None
        assert admin_user.is_staff is True

        login = self.client.post(
            "/api/auth/login",
            {"email": admin_user.email, "password": "Admin@12345"},
            format="json",
        )
        assert login.status_code == 200
        assert login.json()["user"]["role"] == "admin"
