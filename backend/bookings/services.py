"""Transactional booking and cancellation business rules."""
from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from typing import Any

from django.db import transaction
from django.db.models import QuerySet
from django.utils import timezone

from accounts.models import User
from bookings.models import Booking
from config.exceptions import ConflictError, ForbiddenError, NotFoundError, ValidationAppError
from events.models import Event
from events.validators import parse_positive_or_zero_int


class BookingService:
    """Encapsulates atomic ticket booking, listing, and cancellation logic."""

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
            )

    @staticmethod
    def list_user_bookings(user: User) -> QuerySet[Booking]:
        return Booking.objects.select_related("event").filter(user=user).order_by("-booked_at", "-id")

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
                .select_related("event")
                .filter(pk=booking_id)
                .first()
            )
            if booking is None:
                raise NotFoundError("Booking not found.")

            if booking.user_id != user.id:
                raise ForbiddenError("Only the user who made this booking can cancel it.")

            if booking.status == Booking.Status.CANCELLED:
                raise ConflictError("Booking has already been cancelled.")

            if booking.event.date_time <= current_time:
                raise ValidationAppError("Cannot cancel a booking after the event has started.")

            event = Event.objects.select_for_update().get(pk=booking.event_id)
            event.seats_available += booking.tickets
            event.save(update_fields=["seats_available", "updated_at"])

            booking.status = Booking.Status.CANCELLED
            booking.save(update_fields=["status"])
            return booking
