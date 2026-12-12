"""Application services for authentication and admin seeding."""
from __future__ import annotations

from dataclasses import dataclass
from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.validators import validate_email
from rest_framework_simplejwt.tokens import RefreshToken

from accounts.models import User
from config.exceptions import ConflictError, UnauthorizedError, ValidationAppError


@dataclass(frozen=True)
class AuthResult:
    token: str
    user: User


def _issue_jwt(user: User) -> str:
    refresh = RefreshToken.for_user(user)
    access = refresh.access_token
    access["email"] = user.email
    access["name"] = user.name
    access["role"] = user.role
    return str(access)


class AuthService:
    """Encapsulates user registration, login, and admin seeding logic."""

    @staticmethod
    def register_user(name: object, email: object, password: object) -> AuthResult:
        if not isinstance(name, str) or not name.strip():
            raise ValidationAppError("Name is required.")
        if not isinstance(email, str) or not email.strip():
            raise ValidationAppError("A valid email address is required.")

        normalized_email = email.strip().lower()
        try:
            validate_email(normalized_email)
        except DjangoValidationError as exc:
            raise ValidationAppError("A valid email address is required.") from exc

        if not isinstance(password, str) or len(password) < 6:
            raise ValidationAppError("Password must be at least 6 characters long.")

        if User.objects.filter(email=normalized_email).exists():
            raise ConflictError("An account with this email already exists.")

        # Public registration always assigns standard 'user' role.
        user = User.objects.create_user(
            email=normalized_email,
            name=name.strip(),
            password=password,
            role=User.Role.USER,
        )
        return AuthResult(token=_issue_jwt(user), user=user)

    @staticmethod
    def login_user(email: object, password: object) -> AuthResult:
        if not isinstance(email, str) or not isinstance(password, str) or not email.strip() or not password:
            raise UnauthorizedError("Invalid email or password.")

        normalized_email = email.strip().lower()
        user = User.objects.filter(email=normalized_email).first()
        if user is None or not user.is_active or not user.check_password(password):
            raise UnauthorizedError("Invalid email or password.")

        return AuthResult(token=_issue_jwt(user), user=user)

    @staticmethod
    def seed_admin(name: str, email: str, password: str) -> tuple[User, bool]:
        normalized_email = email.strip().lower()
        existing = User.objects.filter(email=normalized_email).first()
        if existing is not None:
            return existing, False

        admin_user = User.objects.create_superuser(
            email=normalized_email,
            name=name.strip(),
            password=password,
        )
        return admin_user, True
