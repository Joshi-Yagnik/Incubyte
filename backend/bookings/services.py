"""Transactional booking, cancellation, and one-time QR check-in business rules."""
from __future__ import annotations

from datetime import datetime
from decimal import Decimal
import secrets
from typing import Any

from django.db import transaction
from django.db.models import QuerySet
from django.utils import timezone

from accounts.models import User
from bookings.models import Booking
from config.exceptions import ConflictError, ForbiddenError, NotFoundError, ValidationAppError
from events.models import Event
from events.validators import parse_positive_or_zero_int, require_non_empty_str


def generate_unique_ticket_code() -> str:
    """Generate a collision-free 8-digit numeric entry code."""
    while True:
        candidate = str(secrets.randbelow(90_000_000) + 10_000_000)
        if not Booking.objects.filter(ticket_code=candidate).exists():
            return candidate


class BookingService:
    """Encapsulates atomic ticket booking, listing, cancellation, and QR check-in logic."""

    @staticmethod
    def book_tickets(
        user: User,
        event_id: int,
        raw_tickets: Any,
        now: datetime | None = None,
    ) -> Booking:
        tickets = parse_positive_or_zero_int(raw_tickets, "tickets", minimum=1)
        current_time = now or timezone.now()

        with transaction.atomic():
            event = Event.objects.select_for_update().filter(pk=event_id).first()
            if event is None:
                raise NotFoundError("Event not found.")

            if event.date_time <= current_time:
                raise ValidationAppError("Cannot book tickets for an event that has already passed.")

            if tickets > event.seats_available:
                raise ConflictError(
                    f"Only {event.seats_available} seat(s) available for this event."
                )

            event.seats_available -= tickets
            event.save(update_fields=["seats_available", "updated_at"])

            total_price = (event.ticket_price * tickets).quantize(Decimal("0.01"))
            return Booking.objects.create(
                user=user,
                event=event,
                tickets=tickets,
                total_price=total_price,
                booked_at=current_time,
                status=Booking.Status.CONFIRMED,
                ticket_code=generate_unique_ticket_code(),
            )

    @staticmethod
    def list_user_bookings(user: User) -> QuerySet[Booking]:
        return (
            Booking.objects.select_related("event", "user")
            .filter(user=user)
            .order_by("-booked_at", "-id")
        )

    @staticmethod
    def list_all_passes() -> QuerySet[Booking]:
        return Booking.objects.select_related("event", "user").order_by("-booked_at", "-id")

    @staticmethod
    def cancel_booking(
        user: User,
        booking_id: int,
        now: datetime | None = None,
    ) -> Booking:
        current_time = now or timezone.now()

        with transaction.atomic():
            booking = (
                Booking.objects.select_for_update()
                .select_related("event", "user")
                .filter(pk=booking_id)
                .first()
            )
            if booking is None:
                raise NotFoundError("Booking not found.")

            if booking.user_id != user.id:
                raise ForbiddenError("Only the user who made this booking can cancel it.")

            if booking.status == Booking.Status.CANCELLED:
                raise ConflictError("Booking has already been cancelled.")

            if booking.is_used:
                raise ConflictError("Cannot cancel a booking that has already been used for entry.")

            if booking.event.date_time <= current_time:
                raise ValidationAppError("Cannot cancel a booking after the event has started.")

            event = Event.objects.select_for_update().get(pk=booking.event_id)
            event.seats_available += booking.tickets
            event.save(update_fields=["seats_available", "updated_at"])

            booking.status = Booking.Status.CANCELLED
            booking.save(update_fields=["status"])
            return booking

    @staticmethod
    def scan_ticket(raw_code: Any, now: datetime | None = None) -> Booking:
        ticket_code = require_non_empty_str(raw_code, "ticketCode")
        current_time = now or timezone.now()

        with transaction.atomic():
            booking = (
                Booking.objects.select_for_update()
                .select_related("event", "user")
                .filter(ticket_code=ticket_code)
                .first()
            )
            if booking is None:
                raise NotFoundError("Invalid ticket code. No matching booking found.")

            if booking.status == Booking.Status.CANCELLED:
                raise ConflictError("Cannot check in a cancelled booking.")

            if booking.is_used:
                used_label = (
                    booking.checked_in_at.strftime("%Y-%m-%d %H:%M UTC")
                    if booking.checked_in_at
                    else "earlier"
                )
                raise ConflictError(f"Ticket code has already been used for entry at {used_label}.")

            booking.is_used = True
            booking.checked_in_at = current_time
            booking.save(update_fields=["is_used", "checked_in_at"])
            return booking
