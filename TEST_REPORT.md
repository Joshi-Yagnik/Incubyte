# Test Suite Report — Event Ticket Booking System

## Summary

| Suite | Runner | Result | Duration | Notes |
| --- | --- | --- | --- | --- |
| Backend API & Business Rules | `pytest -v --cov=. --cov-report=term-missing` | **38 passed, 0 failed** | 33.61s | Python 3.13.18 (Docker), Django 6.1.4, PostgreSQL 16 (`stagepass-postgres`), 96% coverage |
| Frontend SPA Component & Flow Tests | `vitest run` | **12 passed, 0 failed** | 27.96s | Vitest 3.2.7, React Testing Library + jsdom (dark sidebar, card steppers, INR, & Map View) |
| Frontend Type Check & Production Build | `tsc -b && vite build` | **Passed** | 3.20s | Zero TypeScript or bundler errors (`index-BPgFe3Z5.js` 511.47 kB) |
| Live Full-Stack Browser E2E & Mobile Check | Chrome (`playwright-core`) | **Passed** | 15s | Desktop (`1366×860` + `/map`) & Mobile (`375×812` drawer + `/scan` + `/map`) with 0 overflow & 0 errors |

---

## 1. Backend Test Cases (`38/38 Passed`)

### QR Ticket Codes & One-Time Check-In (`backend/tests/test_qr_checkin.py` — 4 tests)
- `test_booking_generates_unique_numeric_ticket_code` — **PASSED**
- `test_admin_can_scan_qr_once_and_second_scan_is_rejected` — **PASSED**
- `test_scan_rejects_cancelled_or_unknown_ticket_code` — **PASSED**
- `test_admin_can_view_issued_passes_list_and_standard_user_is_forbidden` — **PASSED**

### Database Configuration (`backend/tests/test_db_config.py` — 3 tests)
- `test_defaults_to_postgresql_configuration` — **PASSED**
- `test_parses_database_url_for_postgresql` — **PASSED**
- `test_supports_explicit_sqlite_fallback` — **PASSED**

### Authentication & Admin Seeding (`backend/tests/test_auth.py` — 7 tests)
- `test_register_creates_user_and_returns_jwt` — **PASSED**
- `test_register_cannot_self_assign_admin_role` — **PASSED**
- `test_register_rejects_duplicate_email` — **PASSED**
- `test_register_rejects_invalid_or_missing_fields` — **PASSED**
- `test_login_returns_jwt_for_valid_credentials` — **PASSED**
- `test_login_rejects_wrong_password_or_unknown_email` — **PASSED**
- `test_seed_admin_creates_admin_idempotently_and_allows_login` — **PASSED**

### Events CRUD, Permissions & Search (`backend/tests/test_events.py` — 8 tests)
- `test_events_endpoints_require_authentication` — **PASSED**
- `test_admin_can_create_event_and_non_admin_is_forbidden` — **PASSED**
- `test_create_event_rejects_duplicate_event_code` — **PASSED**
- `test_list_events_returns_only_upcoming_events_sorted_by_date` — **PASSED**
- `test_update_event_allows_same_code_and_rejects_other_events_code` — **PASSED**
- `test_delete_event_admin_only` — **PASSED**
- `test_search_events_by_name_venue_category_date_range_and_price_range` — **PASSED**
- `test_event_validation_and_not_found_errors` — **PASSED**

### Bookings, Add-Seats & Cancellation (`backend/tests/test_bookings.py` — 16 tests)
- `test_booking_endpoints_require_authentication` — **PASSED**
- `test_book_tickets_decreases_seats_and_stores_frozen_total_price` — **PASSED**
- `test_book_rejects_invalid_ticket_counts_without_changing_seats[0]` — **PASSED**
- `test_book_rejects_invalid_ticket_counts_without_changing_seats[-2]` — **PASSED**
- `test_book_rejects_invalid_ticket_counts_without_changing_seats[1.5]` — **PASSED**
- `test_book_rejects_invalid_ticket_counts_without_changing_seats[2.5]` — **PASSED**
- `test_book_rejects_invalid_ticket_counts_without_changing_seats[True]` — **PASSED**
- `test_book_rejects_invalid_ticket_counts_without_changing_seats[False]` — **PASSED**
- `test_book_rejects_invalid_ticket_counts_without_changing_seats[None]` — **PASSED**
- `test_book_rejects_invalid_ticket_counts_without_changing_seats[abc]` — **PASSED**
- `test_book_rejects_request_exceeding_available_seats` — **PASSED**
- `test_cannot_book_past_event` — **PASSED**
- `test_add_seats_admin_only_and_validates_whole_number` — **PASSED**
- `test_my_bookings_returns_only_logged_in_users_bookings` — **PASSED**
- `test_cancel_booking_restores_seats_and_blocks_double_cancel` — **PASSED**
- `test_cancel_booking_only_allowed_for_owner_and_before_event_starts` — **PASSED**

### Backend Coverage Breakdown (`96%` Total)

```text
Name                                         Stmts   Miss  Cover   Missing
--------------------------------------------------------------------------
accounts/admin.py                                6      0   100%
accounts/apps.py                                 4      0   100%
accounts/management/commands/seed_admin.py      13      0   100%
accounts/models.py                              35      2    94%   21, 75
accounts/serializers.py                          7      0   100%
accounts/services.py                            53      5    91%   36, 41-42, 45, 62
accounts/urls.py                                 3      0   100%
accounts/views.py                               17      0   100%
bookings/admin.py                                7      0   100%
bookings/apps.py                                 4      0   100%
bookings/models.py                              21      1    95%   42
bookings/serializers.py                         17      0   100%
bookings/services.py                            79      0   100%
bookings/urls.py                                 3      0   100%
bookings/views.py                               33      0   100%
config/__init__.py                               0      0   100%
config/db.py                                    13      0   100%
config/exceptions.py                            42      9    79%   17, 43, 46-52
config/settings.py                              28      0   100%
config/urls.py                                   3      0   100%
events/admin.py                                  6      0   100%
events/apps.py                                   4      0   100%
events/models.py                                15      1    93%   22
events/permissions.py                            8      0   100%
events/serializers.py                           11      0   100%
events/services.py                              94      0   100%
events/urls.py                                   4      0   100%
events/validators.py                            46      6    87%   21, 33, 47, 58-59, 67
events/views.py                                 37      0   100%
--------------------------------------------------------------------------
TOTAL                                          613     24    96%
```

---

## 2. Frontend Test Cases (`12/12 Passed`)

Suite: `frontend/src/__tests__/App.test.tsx` (API client mocked via Vitest):
1. `allows a user to log in and displays upcoming events with proper Book button states` — **PASSED**
2. `supports searching events and booking tickets` — **PASSED**
3. `renders My Bookings and shows Cancel only for cancellable bookings` — **PASSED**
4. `shows Admin controls for adding, editing, deleting events, and adding seats` — **PASSED**
5. `allows new user registration from the register page` — **PASSED**
6. `allows admin to create, edit, and delete an event through modals` — **PASSED**
7. `replaces My bookings with Camera scanner for admin users and verifies QR ticket codes once` — **PASSED**
8. `provides an accessible mobile navigation menu toggle for small screens` — **PASSED**
9. `supports Login As quick admin fill and password visibility toggle on the login page` — **PASSED**
10. `formats ticket prices in Indian Rupees with en-IN grouping` — **PASSED**
11. `renders event category artwork, seat progress bar, quantity steppers, and breadcrumb bar` — **PASSED**
12. `switches to interactive Event Map View with clickable venue pins, directions, and booking` — **PASSED**

---

## 3. Live End-to-End & Mobile Verification

Verified live against Docker Django (`127.0.0.1:8000`) + PostgreSQL 16 (`127.0.0.1:5433`) + Vite (`127.0.0.1:5173`) using headless Google Chrome across desktop (`1366×860`) and mobile (`375×812`) viewports:
- Sign-in flow (`/login`) as seeded Admin (`admin@eventbook.local`) and verification that `My bookings` is replaced with `Camera scanner` for admin
- Admin event creation modal (`CON-2027`, `TECH-2027`, `SPT-2027`) and `Add seats` modal (`120 -> 150`)
- Standard user registration (`/register`)
- Ticket booking (`SPT-2027` sold out -> disabled `Sold out` button; upcoming booking priced in INR `₹` with unique 8-digit pass code)
- My Bookings view (`/bookings`), `View QR pass` modal rendering QR SVG + pass code, & booking cancellation (`SPT-2027` marked `cancelled`)
- Admin Camera scanner (`/scan`) verifying valid QR pass code once (`Entry confirmed`) and updating issued passes table
- Interactive Event Map View (`/map`) displaying clickable numbered pins, pan/zoom controls, floating venue details, booking action, and Google Maps directions
- Mobile (`375×812`) layout audit confirming `scrollWidth <= innerWidth` (zero horizontal overflow) across `/login`, `/register`, `/`, open mobile menu drawer, `/bookings`, QR pass modal, `/scan`, and `/map`
- Confirmed **0 browser console errors** and **0 page errors**.
