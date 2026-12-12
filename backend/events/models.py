"""Event domain model."""
from django.db import models


class Event(models.Model):
    """Represents a bookable upcoming or historical event."""

    event_code = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=200)
    venue = models.CharField(max_length=200)
    category = models.CharField(max_length=64)
    date_time = models.DateTimeField()
    ticket_price = models.DecimalField(max_digits=10, decimal_places=2)
    seats_available = models.PositiveIntegerField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["date_time", "id"]

    def __str__(self) -> str:
        return f"{self.event_code} - {self.name}"
