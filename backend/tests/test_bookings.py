"""TDD tests for bookings, add-seats, business rules, and cancellations."""
from datetime import timedelta
import pytest
from django.utils import timezone

from events.models import Event


def _create_event(admin_client, code: str, dt_iso: str, price: str = "50.00", seats: int = 10) -> dict:
    res = admin_client.post(
        "/api/events",
        {
            "eventCode": code,
            "name": f"Event {code}",
            "venue": "Main Hall",
            "category": "concert",
            "dateTime": dt_iso,
            "ticketPrice": price,
            "seatsAvailable": seats,
        },
        format="json",
    )
    assert res.status_code == 201
    return res.json()


@pytest.mark.django_db
class TestBookingsAndAddSeatsAPI:
    def test_booking_endpoints_require_authentication(self, api_client) -> None:
        assert api_client.post("/api/events/1/book", {"tickets": 1}, format="json").status_code == 401
        assert api_client.post("/api/events/1/add-seats", {"seats": 10}, format="json").status_code == 401
        assert api_client.get("/api/bookings/me").status_code == 401
        assert api_client.post("/api/bookings/1/cancel").status_code == 401

    def test_book_tickets_decreases_seats_and_stores_frozen_total_price(
        self, auth_client, future_iso
    ) -> None:
        admin_client, _ = auth_client(email="admin@example.com", role="admin")
        user_client, user = auth_client(email="buyer@example.com")
        event = _create_event(admin_client, "BK-1", future_iso(7), price="75.00", seats=12)

        booking_res = user_client.post(
            f"/api/events/{event['id']}/book", {"tickets": 3}, format="json"
        )
        assert booking_res.status_code == 201
        booking = booking_res.json()
        assert booking["tickets"] == 3
        assert float(booking["totalPrice"]) == 225.00
        assert booking["status"] == "confirmed"
        assert booking["bookedAt"] is not None
        assert booking["userId"] == user.id
        assert booking["event"]["id"] == event["id"]

        # Verify seats decreased
        events = user_client.get("/api/events").json()
        assert events[0]["seatsAvailable"] == 9

        # Admin raises price later; existing booking totalPrice must stay 225.00
        update_res = admin_client.put(
            f"/api/events/{event['id']}",
            {"ticketPrice": "120.00"},
            format="json",
        )
        assert update_res.status_code == 200

        my_bookings = user_client.get("/api/bookings/me")
        assert my_bookings.status_code == 200
        assert len(my_bookings.json()) == 1
        assert float(my_bookings.json()[0]["totalPrice"]) == 225.00

    @pytest.mark.parametrize("bad_tickets", [0, -2, 1.5, "2.5", True, False, None, "abc"])
    def test_book_rejects_invalid_ticket_counts_without_changing_seats(
        self, auth_client, future_iso, bad_tickets
    ) -> None:
        admin_client, _ = auth_client(email="admin@example.com", role="admin")
        user_client, _ = auth_client(email="buyer@example.com")
        event = _create_event(admin_client, "BK-BAD", future_iso(5), seats=10)

        res = user_client.post(
            f"/api/events/{event['id']}/book", {"tickets": bad_tickets}, format="json"
        )
        assert res.status_code == 400
        assert "error" in res.json()

        db_event = Event.objects.get(pk=event["id"])
        assert db_event.seats_available == 10

    def test_book_rejects_request_exceeding_available_seats(self, auth_client, future_iso) -> None:
        admin_client, _ = auth_client(email="admin@example.com", role="admin")
        user_client, _ = auth_client(email="buyer@example.com")
        event = _create_event(admin_client, "BK-CAP", future_iso(5), seats=4)

        res = user_client.post(f"/api/events/{event['id']}/book", {"tickets": 5}, format="json")
        assert res.status_code in (400, 409)
        assert "error" in res.json()

        db_event = Event.objects.get(pk=event["id"])
        assert db_event.seats_available == 4

    def test_cannot_book_past_event(self, auth_client, past_iso) -> None:
        admin_client, _ = auth_client(email="admin@example.com", role="admin")
        user_client, _ = auth_client(email="buyer@example.com")
        event = _create_event(admin_client, "BK-PAST", past_iso(1), seats=20)

        res = user_client.post(f"/api/events/{event['id']}/book", {"tickets": 2}, format="json")
        assert res.status_code == 400
        assert "error" in res.json()

        db_event = Event.objects.get(pk=event["id"])
        assert db_event.seats_available == 20

    def test_add_seats_admin_only_and_validates_whole_number(
        self, auth_client, future_iso
    ) -> None:
        admin_client, _ = auth_client(email="admin@example.com", role="admin")
        user_client, _ = auth_client(email="user@example.com")
        event = _create_event(admin_client, "SEAT-1", future_iso(6), seats=15)

        assert (
            user_client.post(
                f"/api/events/{event['id']}/add-seats", {"seats": 50}, format="json"
            ).status_code
            == 403
        )
        assert (
            admin_client.post(
                f"/api/events/{event['id']}/add-seats", {"seats": 0}, format="json"
            ).status_code
            == 400
        )

        added = admin_client.post(
            f"/api/events/{event['id']}/add-seats", {"seats": 50}, format="json"
        )
        assert added.status_code == 200
        assert added.json()["seatsAvailable"] == 65

    def test_my_bookings_returns_only_logged_in_users_bookings(
        self, auth_client, future_iso
    ) -> None:
        admin_client, _ = auth_client(email="admin@example.com", role="admin")
        u1_client, _ = auth_client(email="u1@example.com")
        u2_client, _ = auth_client(email="u2@example.com")
        event = _create_event(admin_client, "ME-1", future_iso(4), seats=20)

        u1_client.post(f"/api/events/{event['id']}/book", {"tickets": 2}, format="json")
        u2_client.post(f"/api/events/{event['id']}/book", {"tickets": 4}, format="json")

        u1_bookings = u1_client.get("/api/bookings/me").json()
        u2_bookings = u2_client.get("/api/bookings/me").json()
        assert len(u1_bookings) == 1
        assert u1_bookings[0]["tickets"] == 2
        assert len(u2_bookings) == 1
        assert u2_bookings[0]["tickets"] == 4

    def test_cancel_booking_restores_seats_and_blocks_double_cancel(
        self, auth_client, future_iso
    ) -> None:
        admin_client, _ = auth_client(email="admin@example.com", role="admin")
        user_client, _ = auth_client(email="owner@example.com")
        event = _create_event(admin_client, "CAN-1", future_iso(8), seats=10)

        booking = user_client.post(
            f"/api/events/{event['id']}/book", {"tickets": 4}, format="json"
        ).json()
        assert Event.objects.get(pk=event["id"]).seats_available == 6

        cancelled = user_client.post(f"/api/bookings/{booking['id']}/cancel")
        assert cancelled.status_code == 200
        assert cancelled.json()["status"] == "cancelled"
        assert Event.objects.get(pk=event["id"]).seats_available == 10

        # Cannot cancel twice
        second = user_client.post(f"/api/bookings/{booking['id']}/cancel")
        assert second.status_code in (400, 409)
        assert "error" in second.json()
        assert Event.objects.get(pk=event["id"]).seats_available == 10

    def test_cancel_booking_only_allowed_for_owner_and_before_event_starts(
        self, auth_client, future_iso
    ) -> None:
        admin_client, _ = auth_client(email="admin@example.com", role="admin")
        owner_client, _ = auth_client(email="owner@example.com")
        other_client, _ = auth_client(email="other@example.com")
        event = _create_event(admin_client, "CAN-2", future_iso(5), seats=10)

        booking = owner_client.post(
            f"/api/events/{event['id']}/book", {"tickets": 2}, format="json"
        ).json()

        # Other user (and even admin who didn't make it) cannot cancel owner's booking
        assert other_client.post(f"/api/bookings/{booking['id']}/cancel").status_code == 403
        assert admin_client.post(f"/api/bookings/{booking['id']}/cancel").status_code == 403
        assert Event.objects.get(pk=event["id"]).seats_available == 8

        # Simulate event having already started
        Event.objects.filter(pk=event["id"]).update(date_time=timezone.now() - timedelta(minutes=5))
        late_cancel = owner_client.post(f"/api/bookings/{booking['id']}/cancel")
        assert late_cancel.status_code == 400
        assert "error" in late_cancel.json()
        assert Event.objects.get(pk=event["id"]).seats_available == 8
