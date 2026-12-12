"""Centralized domain exceptions and DRF exception handler."""
from typing import Any
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler


class AppError(Exception):
    """Base application error mapped to an HTTP status code and JSON error payload."""

    status_code: int = status.HTTP_400_BAD_REQUEST

    def __init__(self, message: str, status_code: int | None = None) -> None:
        super().__init__(message)
        self.message = message
        if status_code is not None:
            self.status_code = status_code


class ValidationAppError(AppError):
    status_code = status.HTTP_400_BAD_REQUEST


class UnauthorizedError(AppError):
    status_code = status.HTTP_401_UNAUTHORIZED


class ForbiddenError(AppError):
    status_code = status.HTTP_403_FORBIDDEN


class NotFoundError(AppError):
    status_code = status.HTTP_404_NOT_FOUND


class ConflictError(AppError):
    status_code = status.HTTP_409_CONFLICT


def _extract_drf_message(data: Any) -> str:
    if isinstance(data, dict):
        if "error" in data and isinstance(data["error"], str):
            return data["error"]
        if "detail" in data:
            return str(data["detail"])
        for key, value in data.items():
            msg = _extract_drf_message(value)
            if msg:
                return f"{key}: {msg}" if key != "non_field_errors" else msg
    if isinstance(data, list) and data:
        return _extract_drf_message(data[0])
    return str(data)


def custom_exception_handler(exc: Exception, context: dict[str, Any]) -> Response | None:
    """Return consistent JSON error responses `{ "error": "..." }` for domain and DRF errors."""
    if isinstance(exc, AppError):
        return Response({"error": exc.message}, status=exc.status_code)

    response = exception_handler(exc, context)
    if response is not None:
        message = _extract_drf_message(response.data)
        response.data = {"error": message}
    return response
