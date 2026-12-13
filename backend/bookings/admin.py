from django.contrib import admin
from bookings.models import Booking


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "ticket_code",
        "user",
        "event",
        "tickets",
        "total_price",
        "status",
        "is_used",
        "checked_in_at",
        "booked_at",
    )
    list_filter = ("status", "is_used")
    search_fields = ("ticket_code", "user__email", "event__event_code")
