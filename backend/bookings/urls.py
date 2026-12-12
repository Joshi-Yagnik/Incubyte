"""URL routing for Bookings endpoints."""
from django.urls import re_path
from bookings.views import CancelBookingView, MyBookingsView

urlpatterns = [
    re_path(r"^/me/?$", MyBookingsView.as_view(), name="bookings-me"),
    re_path(r"^/(?P<booking_id>\d+)/cancel/?$", CancelBookingView.as_view(), name="bookings-cancel"),
]
