"""HTTP endpoints for registration and login."""
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.serializers import UserSerializer
from accounts.services import AuthService


class RegisterView(APIView):
    """POST /api/auth/register — Register a new standard user."""

    permission_classes = [AllowAny]

    def post(self, request: Request) -> Response:
        result = AuthService.register_user(
            name=request.data.get("name"),
            email=request.data.get("email"),
            password=request.data.get("password"),
        )
        return Response(
            {
                "token": result.token,
                "user": UserSerializer(result.user).data,
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    """POST /api/auth/login — Authenticate user and issue JWT token."""

    permission_classes = [AllowAny]

    def post(self, request: Request) -> Response:
        result = AuthService.login_user(
            email=request.data.get("email"),
            password=request.data.get("password"),
        )
        return Response(
            {
                "token": result.token,
                "user": UserSerializer(result.user).data,
            },
            status=status.HTTP_200_OK,
        )
