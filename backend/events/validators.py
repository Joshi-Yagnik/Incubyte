"""Reusable input parsing and validation helpers."""
from __future__ import annotations

from datetime import datetime, time, timezone as dt_timezone
from decimal import Decimal, InvalidOperation
from typing import Any

from django.utils import timezone
from django.utils.dateparse import parse_date, parse_datetime

from config.exceptions import ValidationAppError


def parse_positive_or_zero_int(raw: Any, field_name: str, minimum: int = 0) -> int:
    """Validate that a value is a whole integer (excluding booleans) >= minimum."""
    if isinstance(raw, bool):
        raise ValidationAppError(f"{field_name} must be a whole number of at least {minimum}.")
    if isinstance(raw, int):
        value = raw
    elif isinstance(raw, str) and raw.strip().lstrip("+-").isdigit():
        value = int(raw.strip())
    else:
        raise ValidationAppError(f"{field_name} must be a whole number of at least {minimum}.")

    if value < minimum:
        raise ValidationAppError(f"{field_name} must be a whole number of at least {minimum}.")
    return value


def parse_non_negative_decimal(raw: Any, field_name: str) -> Decimal:
    """Parse a finite non-negative Decimal value."""
    if raw is None or isinstance(raw, bool):
        raise ValidationAppError(f"{field_name} must be a non-negative number.")
    try:
        value = Decimal(str(raw).strip())
    except (InvalidOperation, ValueError) as exc:
        raise ValidationAppError(f"{field_name} must be a valid number.") from exc

    if not value.is_finite() or value < Decimal("0"):
        raise ValidationAppError(f"{field_name} must be a non-negative number.")
    return value.quantize(Decimal("0.01"))


def parse_iso_datetime(raw: Any, field_name: str, *, end_of_day_if_date: bool = False) -> datetime:
    """Parse an ISO-8601 date or datetime string into a timezone-aware UTC datetime."""
    if not isinstance(raw, str) or not raw.strip():
        raise ValidationAppError(f"{field_name} must be a valid ISO date/time.")

    text = raw.strip()
    dt = parse_datetime(text)
    if dt is not None:
        if timezone.is_naive(dt):
            return timezone.make_aware(dt, dt_timezone.utc)
        return dt

    date_only = parse_date(text)
    if date_only is not None:
        boundary = time.max if end_of_day_if_date else time.min
        return timezone.make_aware(datetime.combine(date_only, boundary), dt_timezone.utc)

    raise ValidationAppError(f"{field_name} must be a valid ISO date/time.")


def require_non_empty_str(raw: Any, field_name: str) -> str:
    """Validate that a value is a non-empty string after trimming whitespace."""
    if not isinstance(raw, str) or not raw.strip():
        raise ValidationAppError(f"{field_name} is required.")
    return raw.strip()
