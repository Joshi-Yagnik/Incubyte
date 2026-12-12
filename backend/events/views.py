"""HTTP views for Events endpoints."""
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from events.permissions import IsAdminRole
from events.serializers import EventSerializer
from events.services import EventService


class EventListCreateView(APIView):
    """GET /api/events and POST /api/events."""

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsAuthenticated(), IsAdminRole()]
        return [IsAuthenticated()]

    def get(self, request: Request) -> Response:
        events = EventService.list_upcoming()
        return Response(EventSerializer(events, many=True).data, status=status.HTTP_200_OK)

    def post(self, request: Request) -> Response:
        event = EventService.create_event(request.data)
        return Response(EventSerializer(event).data, status=status.HTTP_201_CREATED)


class EventSearchView(APIView):
    """GET /api/events/search — Filter upcoming events."""

    permission_classes = [IsAuthenticated]

    def get(self, request: Request) -> Response:
        events = EventService.search_upcoming(request.query_params)
        return Response(EventSerializer(events, many=True).data, status=status.HTTP_200_OK)


class EventDetailView(APIView):
    """PUT /api/events/:id and DELETE /api/events/:id (Admin only)."""

    permission_classes = [IsAuthenticated, IsAdminRole]

    def put(self, request: Request, event_id: int) -> Response:
        event = EventService.update_event(event_id=event_id, data=request.data)
        return Response(EventSerializer(event).data, status=status.HTTP_200_OK)

    def delete(self, request: Request, event_id: int) -> Response:
        EventService.delete_event(event_id=event_id)
        return Response(status=status.HTTP_204_NO_CONTENT)


class EventAddSeatsView(APIView):
    """POST /api/events/:id/add-seats — Add seats to an event (Admin only)."""

    permission_classes = [IsAuthenticated, IsAdminRole]

    def post(self, request: Request, event_id: int) -> Response:
        event = EventService.add_seats(
            event_id=event_id,
            raw_seats=request.data.get("seats"),
        )
        return Response(EventSerializer(event).data, status=status.HTTP_200_OK)
