"""Shared parsing/validation helpers and EventService business logic."""
from __future__ import annotations

from datetime import datetime, time, timezone as dt_timezone
from decimal import Decimal, InvalidOperation
from typing import Any, Mapping

from django.db import transaction
from django.db.models import QuerySet
from django.utils import timezone
from django.utils.dateparse import parse_date, parse_datetime

from config.exceptions import ConflictError, NotFoundError, ValidationAppError
from events.models import Event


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


def _require_non_empty_str(raw: Any, field_name: str) -> str:
    if not isinstance(raw, str) or not raw.strip():
        raise ValidationAppError(f"{field_name} is required.")
    return raw.strip()


class EventService:
    """Business logic for managing and searching events."""

    @staticmethod
    def list_upcoming(now: datetime | None = None) -> QuerySet[Event]:
        current_time = now or timezone.now()
        return Event.objects.filter(date_time__gt=current_time).order_by("date_time", "id")

    @staticmethod
    def search_upcoming(params: Mapping[str, Any], now: datetime | None = None) -> QuerySet[Event]:
        queryset = EventService.list_upcoming(now=now)

        name = params.get("name")
        if isinstance(name, str) and name.strip():
            queryset = queryset.filter(name__icontains=name.strip())

        venue = params.get("venue")
        if isinstance(venue, str) and venue.strip():
            queryset = queryset.filter(venue__icontains=venue.strip())

        category = params.get("category")
        if isinstance(category, str) and category.strip():
            queryset = queryset.filter(category__iexact=category.strip())

        start_date = params.get("startDate")
        if isinstance(start_date, str) and start_date.strip():
            queryset = queryset.filter(
                date_time__gte=parse_iso_datetime(start_date, "startDate")
            )

        end_date = params.get("endDate")
        if isinstance(end_date, str) and end_date.strip():
            queryset = queryset.filter(
                date_time__lte=parse_iso_datetime(end_date, "endDate", end_of_day_if_date=True)
            )

        min_price = params.get("minPrice")
        if min_price is not None and str(min_price).strip() != "":
            queryset = queryset.filter(
                ticket_price__gte=parse_non_negative_decimal(min_price, "minPrice")
            )

        max_price = params.get("maxPrice")
        if max_price is not None and str(max_price).strip() != "":
            queryset = queryset.filter(
                ticket_price__lte=parse_non_negative_decimal(max_price, "maxPrice")
            )

        return queryset

    @staticmethod
    def create_event(data: Mapping[str, Any]) -> Event:
        event_code = _require_non_empty_str(data.get("eventCode"), "eventCode")
        if Event.objects.filter(event_code__iexact=event_code).exists():
            raise ConflictError(f"Event code '{event_code}' already exists.")

        name = _require_non_empty_str(data.get("name"), "name")
        venue = _require_non_empty_str(data.get("venue"), "venue")
        category = _require_non_empty_str(data.get("category"), "category")
        date_time = parse_iso_datetime(data.get("dateTime"), "dateTime")
        ticket_price = parse_non_negative_decimal(data.get("ticketPrice"), "ticketPrice")
        seats_available = parse_positive_or_zero_int(
            data.get("seatsAvailable"), "seatsAvailable", minimum=0
        )

        return Event.objects.create(
            event_code=event_code,
            name=name,
            venue=venue,
            category=category.lower(),
            date_time=date_time,
            ticket_price=ticket_price,
            seats_available=seats_available,
        )

    @staticmethod
    def get_event_or_404(event_id: int) -> Event:
        event = Event.objects.filter(pk=event_id).first()
        if event is None:
            raise NotFoundError("Event not found.")
        return event

    @staticmethod
    def update_event(event_id: int, data: Mapping[str, Any]) -> Event:
        event = EventService.get_event_or_404(event_id)

        if "eventCode" in data:
            new_code = _require_non_empty_str(data.get("eventCode"), "eventCode")
            duplicate = (
                Event.objects.filter(event_code__iexact=new_code)
                .exclude(pk=event.pk)
                .exists()
            )
            if duplicate:
                raise ConflictError(f"Event code '{new_code}' already exists.")
            event.event_code = new_code

        if "name" in data:
            event.name = _require_non_empty_str(data.get("name"), "name")
        if "venue" in data:
            event.venue = _require_non_empty_str(data.get("venue"), "venue")
        if "category" in data:
            event.category = _require_non_empty_str(data.get("category"), "category").lower()
        if "dateTime" in data:
            event.date_time = parse_iso_datetime(data.get("dateTime"), "dateTime")
        if "ticketPrice" in data:
            event.ticket_price = parse_non_negative_decimal(data.get("ticketPrice"), "ticketPrice")
        if "seatsAvailable" in data:
            event.seats_available = parse_positive_or_zero_int(
                data.get("seatsAvailable"), "seatsAvailable", minimum=0
            )

        event.save()
        return event

    @staticmethod
    def delete_event(event_id: int) -> None:
        event = EventService.get_event_or_404(event_id)
        event.delete()

    @staticmethod
    def add_seats(event_id: int, raw_seats: Any) -> Event:
        seats = parse_positive_or_zero_int(raw_seats, "seats", minimum=1)
        with transaction.atomic():
            event = Event.objects.select_for_update().filter(pk=event_id).first()
            if event is None:
                raise NotFoundError("Event not found.")
            event.seats_available += seats
            event.save(update_fields=["seats_available", "updated_at"])
            return event
