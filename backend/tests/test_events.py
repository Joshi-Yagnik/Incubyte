"""TDD tests for Events CRUD, permissions, unique event codes, and search filters."""
from datetime import timedelta
import pytest
from django.utils import timezone


@pytest.mark.django_db
class TestEventsAPI:
    def test_events_endpoints_require_authentication(self, api_client) -> None:
        assert api_client.get("/api/events").status_code == 401
        assert api_client.get("/api/events/search?name=rock").status_code == 401
        assert api_client.post("/api/events", {}, format="json").status_code == 401
        assert api_client.put("/api/events/1", {}, format="json").status_code == 401
        assert api_client.delete("/api/events/1").status_code == 401

    def test_admin_can_create_event_and_non_admin_is_forbidden(self, auth_client, future_iso) -> None:
        user_client, _ = auth_client(email="user1@example.com")
        admin_client, _ = auth_client(email="admin@example.com", role="admin")

        payload = {
            "eventCode": "EVT-101",
            "name": "Rock Legends Live",
            "venue": "Madison Square Garden",
            "category": "concert",
            "dateTime": future_iso(10),
            "ticketPrice": "120.50",
            "seatsAvailable": 200,
        }

        forbidden = user_client.post("/api/events", payload, format="json")
        assert forbidden.status_code == 403

        created = admin_client.post("/api/events", payload, format="json")
        assert created.status_code == 201
        data = created.json()
        assert data["id"] is not None
        assert data["eventCode"] == "EVT-101"
        assert data["name"] == "Rock Legends Live"
        assert data["venue"] == "Madison Square Garden"
        assert data["category"] == "concert"
        assert float(data["ticketPrice"]) == 120.50
        assert data["seatsAvailable"] == 200

    def test_create_event_rejects_duplicate_event_code(self, auth_client, future_iso) -> None:
        admin_client, _ = auth_client(email="admin@example.com", role="admin")
        payload = {
            "eventCode": "CONF-2027",
            "name": "AI Summit",
            "venue": "Tech Hall",
            "category": "conference",
            "dateTime": future_iso(15),
            "ticketPrice": "99.00",
            "seatsAvailable": 100,
        }
        assert admin_client.post("/api/events", payload, format="json").status_code == 201

        dup = admin_client.post(
            "/api/events",
            {**payload, "eventCode": "conf-2027", "name": "Another Event"},
            format="json",
        )
        assert dup.status_code == 409
        assert "error" in dup.json()

    def test_list_events_returns_only_upcoming_events_sorted_by_date(
        self, auth_client, future_iso, past_iso
    ) -> None:
        admin_client, _ = auth_client(email="admin@example.com", role="admin")
        user_client, _ = auth_client(email="viewer@example.com")

        admin_client.post(
            "/api/events",
            {
                "eventCode": "PAST-1",
                "name": "Yesterday Concert",
                "venue": "Old Arena",
                "category": "concert",
                "dateTime": past_iso(1),
                "ticketPrice": "50.00",
                "seatsAvailable": 10,
            },
            format="json",
        )
        admin_client.post(
            "/api/events",
            {
                "eventCode": "FUT-2",
                "name": "Later Show",
                "venue": "City Theatre",
                "category": "theatre",
                "dateTime": future_iso(20),
                "ticketPrice": "75.00",
                "seatsAvailable": 40,
            },
            format="json",
        )
        admin_client.post(
            "/api/events",
            {
                "eventCode": "FUT-1",
                "name": "Sooner Match",
                "venue": "National Stadium",
                "category": "sports",
                "dateTime": future_iso(3),
                "ticketPrice": "60.00",
                "seatsAvailable": 80,
            },
            format="json",
        )

        res = user_client.get("/api/events")
        assert res.status_code == 200
        codes = [e["eventCode"] for e in res.json()]
        assert codes == ["FUT-1", "FUT-2"]

    def test_update_event_allows_same_code_and_rejects_other_events_code(
        self, auth_client, future_iso
    ) -> None:
        admin_client, _ = auth_client(email="admin@example.com", role="admin")
        user_client, _ = auth_client(email="user@example.com")

        e1 = admin_client.post(
            "/api/events",
            {
                "eventCode": "EVT-A",
                "name": "Event A",
                "venue": "Venue A",
                "category": "concert",
                "dateTime": future_iso(4),
                "ticketPrice": "40.00",
                "seatsAvailable": 50,
            },
            format="json",
        ).json()
        admin_client.post(
            "/api/events",
            {
                "eventCode": "EVT-B",
                "name": "Event B",
                "venue": "Venue B",
                "category": "sports",
                "dateTime": future_iso(8),
                "ticketPrice": "80.00",
                "seatsAvailable": 60,
            },
            format="json",
        )

        # Non-admin blocked
        assert (
            user_client.put(f"/api/events/{e1['id']}", {"name": "Hacked"}, format="json").status_code
            == 403
        )

        # Updating same event keeping its own code succeeds
        updated = admin_client.put(
            f"/api/events/{e1['id']}",
            {
                "eventCode": "EVT-A",
                "name": "Event A Updated",
                "venue": "Venue A2",
                "category": "concert",
                "dateTime": future_iso(5),
                "ticketPrice": "45.00",
                "seatsAvailable": 55,
            },
            format="json",
        )
        assert updated.status_code == 200
        assert updated.json()["name"] == "Event A Updated"
        assert float(updated.json()["ticketPrice"]) == 45.0

        # Updating to EVT-B fails with 409
        conflict = admin_client.put(
            f"/api/events/{e1['id']}",
            {"eventCode": "EVT-B"},
            format="json",
        )
        assert conflict.status_code == 409
        assert "error" in conflict.json()

    def test_delete_event_admin_only(self, auth_client, future_iso) -> None:
        admin_client, _ = auth_client(email="admin@example.com", role="admin")
        user_client, _ = auth_client(email="user@example.com")

        created = admin_client.post(
            "/api/events",
            {
                "eventCode": "DEL-1",
                "name": "Delete Me",
                "venue": "Hall",
                "category": "theatre",
                "dateTime": future_iso(6),
                "ticketPrice": "30.00",
                "seatsAvailable": 20,
            },
            format="json",
        ).json()

        assert user_client.delete(f"/api/events/{created['id']}").status_code == 403
        assert admin_client.delete(f"/api/events/{created['id']}").status_code == 204
        assert admin_client.delete(f"/api/events/{created['id']}").status_code == 404

        listed = user_client.get("/api/events").json()
        assert all(e["id"] != created["id"] for e in listed)

    def test_search_events_by_name_venue_category_date_range_and_price_range(
        self, auth_client
    ) -> None:
        admin_client, _ = auth_client(email="admin@example.com", role="admin")
        user_client, _ = auth_client(email="searcher@example.com")

        base = timezone.now().replace(hour=12, minute=0, second=0, microsecond=0)
        d5 = (base + timedelta(days=5)).isoformat()
        d12 = (base + timedelta(days=12)).isoformat()
        d25 = (base + timedelta(days=25)).isoformat()

        samples = [
            {
                "eventCode": "S-1",
                "name": "Jazz Nights",
                "venue": "Blue Note Club",
                "category": "concert",
                "dateTime": d5,
                "ticketPrice": "45.00",
                "seatsAvailable": 100,
            },
            {
                "eventCode": "S-2",
                "name": "DjangoCon World",
                "venue": "Grand Convention Center",
                "category": "conference",
                "dateTime": d12,
                "ticketPrice": "150.00",
                "seatsAvailable": 300,
            },
            {
                "eventCode": "S-3",
                "name": "Championship Finals",
                "venue": "Metro Stadium",
                "category": "sports",
                "dateTime": d25,
                "ticketPrice": "90.00",
                "seatsAvailable": 500,
            },
        ]
        for s in samples:
            assert admin_client.post("/api/events", s, format="json").status_code == 201

        assert [e["eventCode"] for e in user_client.get("/api/events/search?name=jazz").json()] == [
            "S-1"
        ]
        assert [e["eventCode"] for e in user_client.get("/api/events/search?venue=convention").json()] == [
            "S-2"
        ]
        assert [e["eventCode"] for e in user_client.get("/api/events/search?category=sports").json()] == [
            "S-3"
        ]
        assert [
            e["eventCode"]
            for e in user_client.get("/api/events/search?minPrice=50&maxPrice=120").json()
        ] == ["S-3"]

        start_date = (base + timedelta(days=10)).date().isoformat()
        end_date = (base + timedelta(days=15)).date().isoformat()
        date_filtered = user_client.get(
            f"/api/events/search?startDate={start_date}&endDate={end_date}"
        )
        assert date_filtered.status_code == 200
        assert [e["eventCode"] for e in date_filtered.json()] == ["S-2"]

    def test_event_validation_and_not_found_errors(self, auth_client, future_iso) -> None:
        admin_client, _ = auth_client(email="admin@example.com", role="admin")
        user_client, _ = auth_client(email="user@example.com")

        bad_price = admin_client.post(
            "/api/events",
            {
                "eventCode": "BAD-1",
                "name": "Bad Price",
                "venue": "Hall",
                "category": "concert",
                "dateTime": future_iso(3),
                "ticketPrice": "-10.00",
                "seatsAvailable": 10,
            },
            format="json",
        )
        assert bad_price.status_code == 400

        bad_date = admin_client.post(
            "/api/events",
            {
                "eventCode": "BAD-2",
                "name": "Bad Date",
                "venue": "Hall",
                "category": "concert",
                "dateTime": "not-a-date",
                "ticketPrice": "10.00",
                "seatsAvailable": 10,
            },
            format="json",
        )
        assert bad_date.status_code == 400

        assert admin_client.put("/api/events/99999", {"name": "Ghost"}, format="json").status_code == 404
        assert admin_client.post("/api/events/99999/add-seats", {"seats": 5}, format="json").status_code == 404
        assert user_client.post("/api/events/99999/book", {"tickets": 1}, format="json").status_code == 404
        assert user_client.post("/api/bookings/99999/cancel").status_code == 404
        assert user_client.get("/api/events/search?minPrice=abc").status_code == 400
        assert user_client.get("/api/events/search?startDate=invalid").status_code == 400
