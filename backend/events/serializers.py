"""Serializers for Event API payloads."""
from rest_framework import serializers
from events.models import Event


class EventSerializer(serializers.ModelSerializer):
    eventCode = serializers.CharField(source="event_code")
    dateTime = serializers.DateTimeField(source="date_time")
    ticketPrice = serializers.DecimalField(
        source="ticket_price", max_digits=10, decimal_places=2, coerce_to_string=False
    )
    seatsAvailable = serializers.IntegerField(source="seats_available")

    class Meta:
        model = Event
        fields = (
            "id",
            "eventCode",
            "name",
            "venue",
            "category",
            "dateTime",
            "ticketPrice",
            "seatsAvailable",
        )
        read_only_fields = fields
