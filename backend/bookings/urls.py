"""URL routing for Bookings and QR check-in endpoints."""
from django.urls import re_path
from bookings.views import (
    AdminPassesListView,
    CancelBookingView,
    MyBookingsView,
    ScanTicketView,
)

urlpatterns = [
    re_path(r"^/me/?$", MyBookingsView.as_view(), name="bookings-me"),
    re_path(r"^/passes/?$", AdminPassesListView.as_view(), name="bookings-passes"),
    re_path(r"^/scan/?$", ScanTicketView.as_view(), name="bookings-scan"),
    re_path(r"^/(?P<booking_id>\d+)/cancel/?$", CancelBookingView.as_view(), name="bookings-cancel"),
]
