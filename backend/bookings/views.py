"""HTTP views for Bookings and Admin QR check-in endpoints."""
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from bookings.serializers import BookingSerializer
from bookings.services import BookingService
from events.permissions import IsAdminRole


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


class AdminPassesListView(APIView):
    """GET /api/bookings/passes — List all issued ticket passes and check-in state (Admin only)."""

    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request: Request) -> Response:
        bookings = BookingService.list_all_passes()
        return Response(BookingSerializer(bookings, many=True).data, status=status.HTTP_200_OK)


class ScanTicketView(APIView):
    """POST /api/bookings/scan — Verify and mark a QR ticket code as used once (Admin only)."""

    permission_classes = [IsAuthenticated, IsAdminRole]

    def post(self, request: Request) -> Response:
        booking = BookingService.scan_ticket(raw_code=request.data.get("ticketCode"))
        return Response(BookingSerializer(booking).data, status=status.HTTP_200_OK)
