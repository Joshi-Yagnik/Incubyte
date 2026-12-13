"""TDD tests for unique booking ticket codes, QR pass listing, and one-time check-in scanning."""
from datetime import timedelta
import pytest
from django.utils import timezone


def _create_event(admin_client, code: str = "QR-101") -> dict:
    dt_iso = (timezone.now() + timedelta(days=5)).replace(microsecond=0).isoformat()
    res = admin_client.post(
        "/api/events",
        {
            "eventCode": code,
            "name": "QR Concert Night",
            "venue": "Grand Arena",
            "category": "concert",
            "dateTime": dt_iso,
            "ticketPrice": "60.00",
            "seatsAvailable": 20,
        },
        format="json",
    )
    assert res.status_code == 201
    return res.json()


@pytest.mark.django_db
class TestQRTicketCodeAndCheckIn:
    def test_booking_generates_unique_numeric_ticket_code(self, auth_client) -> None:
        admin_client, _ = auth_client(email="admin@example.com", role="admin")
        u1_client, _ = auth_client(email="u1@example.com")
        u2_client, _ = auth_client(email="u2@example.com")
        event = _create_event(admin_client)

        b1 = u1_client.post(f"/api/events/{event['id']}/book", {"tickets": 2}, format="json").json()
        b2 = u2_client.post(f"/api/events/{event['id']}/book", {"tickets": 1}, format="json").json()

        assert "ticketCode" in b1 and b1["ticketCode"].isdigit() and len(b1["ticketCode"]) >= 8
        assert "ticketCode" in b2 and b2["ticketCode"].isdigit() and len(b2["ticketCode"]) >= 8
        assert b1["ticketCode"] != b2["ticketCode"]
        assert b1["isUsed"] is False
        assert b1["checkedInAt"] is None

    def test_admin_can_scan_qr_once_and_second_scan_is_rejected(
        self, api_client, auth_client
    ) -> None:
        admin_client, _ = auth_client(email="admin@example.com", role="admin")
        user_client, _ = auth_client(email="guest@example.com", name="Guest User")
        event = _create_event(admin_client, "QR-SCAN-1")

        booking = user_client.post(
            f"/api/events/{event['id']}/book", {"tickets": 2}, format="json"
        ).json()
        code = booking["ticketCode"]

        # Unauthenticated and standard user cannot scan tickets
        assert api_client.post("/api/bookings/scan", {"ticketCode": code}, format="json").status_code == 401
        assert user_client.post("/api/bookings/scan", {"ticketCode": code}, format="json").status_code == 403

        # First scan succeeds and marks ticket as used
        first_scan = admin_client.post(
            "/api/bookings/scan", {"ticketCode": code}, format="json"
        )
        assert first_scan.status_code == 200
        scan_data = first_scan.json()
        assert scan_data["ticketCode"] == code
        assert scan_data["isUsed"] is True
        assert scan_data["checkedInAt"] is not None
        assert scan_data["userName"] == "Guest User"
        assert scan_data["event"]["eventCode"] == "QR-SCAN-1"

        # Second scan with same QR code must be rejected (cannot be used again)
        second_scan = admin_client.post(
            "/api/bookings/scan", {"ticketCode": code}, format="json"
        )
        assert second_scan.status_code == 409
        assert "already been used" in second_scan.json()["error"].lower()

        # Once entry is done, booking cannot be cancelled
        cancel_after_use = user_client.post(f"/api/bookings/{booking['id']}/cancel")
        assert cancel_after_use.status_code == 409
        assert "error" in cancel_after_use.json()

    def test_scan_rejects_cancelled_or_unknown_ticket_code(self, auth_client) -> None:
        admin_client, _ = auth_client(email="admin@example.com", role="admin")
        user_client, _ = auth_client(email="guest2@example.com")
        event = _create_event(admin_client, "QR-SCAN-2")

        booking = user_client.post(
            f"/api/events/{event['id']}/book", {"tickets": 1}, format="json"
        ).json()
        assert user_client.post(f"/api/bookings/{booking['id']}/cancel").status_code == 200

        cancelled_scan = admin_client.post(
            "/api/bookings/scan", {"ticketCode": booking["ticketCode"]}, format="json"
        )
        assert cancelled_scan.status_code == 409
        assert "cancelled" in cancelled_scan.json()["error"].lower()

        missing_scan = admin_client.post(
            "/api/bookings/scan", {"ticketCode": "00000000"}, format="json"
        )
        assert missing_scan.status_code == 404
        assert "error" in missing_scan.json()

    def test_admin_can_view_issued_passes_list_and_standard_user_is_forbidden(
        self, auth_client
    ) -> None:
        admin_client, _ = auth_client(email="admin@example.com", role="admin")
        user_client, _ = auth_client(email="buyer@example.com", name="Buyer One")
        event = _create_event(admin_client, "QR-LIST-1")

        booking = user_client.post(
            f"/api/events/{event['id']}/book", {"tickets": 3}, format="json"
        ).json()

        assert user_client.get("/api/bookings/passes").status_code == 403

        res = admin_client.get("/api/bookings/passes")
        assert res.status_code == 200
        passes = res.json()
        assert len(passes) == 1
        assert passes[0]["ticketCode"] == booking["ticketCode"]
        assert passes[0]["userName"] == "Buyer One"
        assert passes[0]["isUsed"] is False
