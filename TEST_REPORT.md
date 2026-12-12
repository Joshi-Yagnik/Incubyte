# Test Suite Report — Event Ticket Booking System

## Summary

| Suite | Runner | Result | Duration | Notes |
| --- | --- | --- | --- | --- |
| Backend API & Business Rules | `pytest -v --cov=. --cov-report=term-missing` | **31 passed, 0 failed** | 98.40s | Python 3.14.0, Django 6.1.4, file-backed SQLite (`test_db.sqlite3`) |
| Frontend SPA Component & Flow Tests | `vitest run` | **6 passed, 0 failed** | 25.05s | Vitest 3.2.7, React Testing Library + jsdom |
| Frontend Type Check & Production Build | `tsc -b && vite build` | **Passed** | 17.12s | Zero TypeScript or bundler errors |
| Live Full-Stack Browser E2E Check | Chrome (`playwright-core`) | **Passed** | 1m14s | 0 console errors, 0 page errors across all flows |

---

## 1. Backend Test Cases (`31/31 Passed`)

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
bookings/admin.py                                6      0   100%
bookings/apps.py                                 4      0   100%
bookings/models.py                              18      1    94%   39
bookings/serializers.py                         12      0   100%
bookings/services.py                            51      0   100%
bookings/urls.py                                 3      0   100%
bookings/views.py                               22      0   100%
config/exceptions.py                            42      9    79%   17, 43, 46-52
config/settings.py                              25      0   100%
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
TOTAL                                          549     24    96%
```

---

## 2. Frontend Test Cases (`6/6 Passed`)

Suite: `frontend/src/__tests__/App.test.tsx` (API client mocked via Vitest):
1. `allows a user to log in and displays upcoming events with proper Book button states` — **PASSED**
2. `supports searching events and booking tickets` — **PASSED**
3. `renders My Bookings and shows Cancel only for cancellable bookings` — **PASSED**
4. `shows Admin controls for adding, editing, deleting events, and adding seats` — **PASSED**
5. `allows new user registration from the register page` — **PASSED**
6. `allows admin to create, edit, and delete an event through modals` — **PASSED**

---

## 3. Live End-to-End Verification

Verified live against Django (`127.0.0.1:8000`) + Vite (`127.0.0.1:5173`) + SQLite (`backend/db.sqlite3`) using headless Google Chrome:
- Sign-in flow (`/login`) as seeded Admin (`admin@eventbook.local`)
- Admin event creation modal (`CON-2027`, `TECH-2027`, `SPT-2027`) and `Add Seats` modal (`120 -> 150`)
- Standard user registration (`/register`)
- Ticket booking (`SPT-2027` sold out -> disabled `Sold Out` button; `CON-2027` booked `2` seats -> `$170.00`)
- My Bookings view (`/bookings`) & booking cancellation (`SPT-2027` marked `cancelled`)
- Confirmed **0 browser console errors** and **0 page errors**.
