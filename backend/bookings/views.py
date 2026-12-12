"""HTTP views for Bookings endpoints."""
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from bookings.serializers import BookingSerializer
from bookings.services import BookingService


class BookEventView(APIView):
    """POST /api/events/:id/book — Book tickets for an upcoming event."""

    permission_classes = [IsAuthenticated]

    def post(self, request: Request, event_id: int) -> Response:
        booking = BookingService.book_tickets(
            user=request.user,
            event_id=event_id,
            raw_tickets=request.data.get("tickets"),
        )
        return Response(BookingSerializer(booking).data, status=status.HTTP_201_CREATED)


class MyBookingsView(APIView):
    """GET /api/bookings/me — List logged-in user's bookings."""

    permission_classes = [IsAuthenticated]

    def get(self, request: Request) -> Response:
        bookings = BookingService.list_user_bookings(request.user)
        return Response(BookingSerializer(bookings, many=True).data, status=status.HTTP_200_OK)


class CancelBookingView(APIView):
    """POST /api/bookings/:id/cancel — Cancel a booking owned by the logged-in user."""

    permission_classes = [IsAuthenticated]

    def post(self, request: Request, booking_id: int) -> Response:
        booking = BookingService.cancel_booking(user=request.user, booking_id=booking_id)
        return Response(BookingSerializer(booking).data, status=status.HTTP_200_OK)
