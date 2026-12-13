"""Serializers for Booking API payloads."""
from rest_framework import serializers
from bookings.models import Booking
from events.serializers import EventSerializer


class BookingSerializer(serializers.ModelSerializer):
    userId = serializers.IntegerField(source="user_id")
    userName = serializers.CharField(source="user.name", read_only=True)
    userEmail = serializers.EmailField(source="user.email", read_only=True)
    event = EventSerializer(read_only=True)
    totalPrice = serializers.DecimalField(
        source="total_price", max_digits=12, decimal_places=2, coerce_to_string=False
    )
    bookedAt = serializers.DateTimeField(source="booked_at")
    ticketCode = serializers.CharField(source="ticket_code")
    isUsed = serializers.BooleanField(source="is_used")
    checkedInAt = serializers.DateTimeField(source="checked_in_at", allow_null=True)

    class Meta:
        model = Booking
        fields = (
            "id",
            "userId",
            "userName",
            "userEmail",
            "event",
            "tickets",
            "totalPrice",
            "bookedAt",
            "status",
            "ticketCode",
            "isUsed",
            "checkedInAt",
        )
        read_only_fields = fields
