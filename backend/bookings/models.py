"""Booking domain model storing immutable ticket count, total price, and one-time QR pass code."""
from django.conf import settings
from django.db import models
from django.utils import timezone

from events.models import Event


class Booking(models.Model):
    """Represents a user's ticket booking and one-time entry pass for an event."""

    class Status(models.TextChoices):
        CONFIRMED = "confirmed", "Confirmed"
        CANCELLED = "cancelled", "Cancelled"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="bookings",
    )
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name="bookings",
    )
    tickets = models.PositiveIntegerField()
    total_price = models.DecimalField(max_digits=12, decimal_places=2)
    booked_at = models.DateTimeField(default=timezone.now)
    status = models.CharField(
        max_length=16,
        choices=Status.choices,
        default=Status.CONFIRMED,
    )
    ticket_code = models.CharField(max_length=16, unique=True)
    is_used = models.BooleanField(default=False)
    checked_in_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-booked_at", "-id"]

    def __str__(self) -> str:
        return (
            f"Booking #{self.pk} [{self.ticket_code}] ({self.status}) - "
            f"{self.tickets}x {self.event.event_code}"
        )
