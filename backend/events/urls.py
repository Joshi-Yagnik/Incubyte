"""URL routing for Events endpoints."""
from django.urls import re_path
from bookings.views import BookEventView
from events.views import (
    EventAddSeatsView,
    EventDetailView,
    EventListCreateView,
    EventSearchView,
)

urlpatterns = [
    re_path(r"^/?$", EventListCreateView.as_view(), name="event-list-create"),
    re_path(r"^/search/?$", EventSearchView.as_view(), name="event-search"),
    re_path(r"^/(?P<event_id>\d+)/?$", EventDetailView.as_view(), name="event-detail"),
    re_path(r"^/(?P<event_id>\d+)/book/?$", BookEventView.as_view(), name="event-book"),
    re_path(
        r"^/(?P<event_id>\d+)/add-seats/?$",
        EventAddSeatsView.as_view(),
        name="event-add-seats",
    ),
]
