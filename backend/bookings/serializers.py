"""Serializers for Booking API payloads."""
from rest_framework import serializers
from bookings.models import Booking
from events.serializers import EventSerializer


class BookingSerializer(serializers.ModelSerializer):
    userId = serializers.IntegerField(source="user_id")
    event = EventSerializer(read_only=True)
    totalPrice = serializers.DecimalField(
        source="total_price", max_digits=12, decimal_places=2, coerce_to_string=False
    )
    bookedAt = serializers.DateTimeField(source="booked_at")

    class Meta:
        model = Booking
        fields = (
            "id",
            "userId",
            "event",
            "tickets",
            "totalPrice",
            "bookedAt",
            "status",
        )
        read_only_fields = fields
