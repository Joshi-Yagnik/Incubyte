# StagePass — Event Ticket Booking System

A full-stack Event Ticket Booking System built using **Test-Driven Development (TDD)** with **Python + Django (Django REST Framework)**, a file-backed **SQLite** database, and a **React + TypeScript + Tailwind CSS** single-page application.

## Features & Business Rules

### Backend REST API (Django + DRF + SimpleJWT)
- **Token-Based Authentication (`JWT`)** with role-based access control (`user` and `admin`).
- **Database Persistence**: File-backed SQLite (`backend/db.sqlite3`), with atomic database transactions (`transaction.atomic()` + `select_for_update()`) for ticket bookings, seat additions, and cancellations.
- **Auth Endpoints**:
  - `POST /api/auth/register` — Register a standard user account and receive a JWT token.
  - `POST /api/auth/login` — Log in with email and password to receive a JWT token.
- **Events Endpoints (Protected)**:
  - `GET /api/events` — List all upcoming events ordered chronologically.
  - `GET /api/events/search` — Filter upcoming events by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, and `maxPrice`.
  - `POST /api/events` *(Admin only)* — Create a new event with unique `eventCode`.
  - `PUT /api/events/:id` *(Admin only)* — Update event details while enforcing unique `eventCode`.
  - `DELETE /api/events/:id` *(Admin only)* — Delete an event.
- **Bookings Endpoints (Protected)**:
  - `POST /api/events/:id/book` — Book `{ "tickets": N }` tickets for an upcoming event. Enforces whole-number `>= 1`, available seat bounds, and rejects past events. Stores frozen `totalPrice` at booking time, `bookedAt`, and `status`.
  - `POST /api/events/:id/add-seats` *(Admin only)* — Add `{ "seats": N }` seats to an event.
  - `GET /api/bookings/me` — View the logged-in user's bookings.
  - `POST /api/bookings/:id/cancel` — Cancel a booking (allowed only for the booking owner, only before the event starts, and only once; returns tickets to `seatsAvailable`).

### Frontend SPA (HTML5, CSS3, Tailwind CSS, React)
- User registration and login views.
- Upcoming events dashboard with search & multi-criteria filter controls.
- Ticket quantity selector and **Book** button per event (automatically disabled when sold out or after the event starts).
- **My Bookings** page displaying booking history and a **Cancel Booking** button only on cancellable bookings.
- **Admin UI** (visible for admin accounts) to create, edit, delete events, and add seats.

---

## Project Structure

```text
Incubyte/
├── backend/
│   ├── accounts/          # Custom User model, AuthService, register/login endpoints, seed_admin command
│   ├── events/            # Event model, validators, EventService, IsAdminRole permission, CRUD/search/add-seats
│   ├── bookings/          # Booking model, transactional BookingService, book/me/cancel endpoints
│   ├── config/            # Django settings, URLs, custom JSON exception handler
│   ├── tests/             # pytest-django unit & API integration tests
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/           # Typed REST API client
│   │   ├── components/    # Navbar, SearchFilterBar, EventCard, EventFormModal, AddSeatsModal
│   │   ├── context/       # AuthContext (JWT & user persistence)
│   │   ├── pages/         # LoginPage, RegisterPage, DashboardPage, MyBookingsPage
│   │   └── __tests__/     # Vitest + React Testing Library UI tests
│   └── package.json
├── docs/screenshots/      # Screenshots of the running application
├── prompts/               # Raw AI session chat history
├── TEST_REPORT.md         # Detailed test & coverage report
└── README.md
```

---

## Local Setup & Running Instructions

### Prerequisites
- **Python 3.12+** (tested on Python `3.14.0`)
- **Node.js 20+** and **npm** (tested on Node `v25.2.1`, npm `11.6.2`)

### 1. Backend Setup (Django API)

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment and install dependencies:
- **Windows (PowerShell)**:
  ```powershell
  .\.venv\Scripts\Activate.ps1
  pip install -r requirements.txt
  ```
- **macOS / Linux**:
  ```bash
  source .venv/bin/activate
  pip install -r requirements.txt
  ```

Run database migrations, seed the default Admin user, and start the API server:
```bash
python manage.py migrate
python manage.py seed_admin
python manage.py runserver 127.0.0.1:8000
```

- **Default Seeded Admin Credentials** *(configurable via `ADMIN_EMAIL` / `ADMIN_PASSWORD` env vars, see `backend/.env.example`)*:
  - **Email**: `admin@eventbook.local`
  - **Password**: `Admin@12345`

### 2. Frontend Setup (React + Tailwind SPA)

In a separate terminal:
```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser. Vite proxies `/api/*` requests directly to `http://127.0.0.1:8000`.

### 3. Running the Test Suites

- **Backend Tests + Coverage** (from `backend/`):
  ```bash
  pytest -v --cov=. --cov-report=term-missing
  ```
- **Frontend Tests + Production Build** (from `frontend/`):
  ```bash
  npm test
  npm run build
  ```

See [TEST_REPORT.md](./TEST_REPORT.md) for the full recorded test report (`31/31` backend tests at `96%` coverage, `6/6` frontend UI tests).

---

## Screenshots

### Login Page
![Login Page](./docs/screenshots/login.png)

### Admin Dashboard (Create, Edit, Delete Events & Add Seats)
![Admin Dashboard](./docs/screenshots/admin-dashboard.png)

### User Dashboard (Search, Booking & Sold-Out Disabled State)
![User Dashboard](./docs/screenshots/user-dashboard.png)

### My Bookings (Confirmed & Cancelled Bookings)
![My Bookings Page](./docs/screenshots/my-bookings.png)

---

## My AI Usage

### AI Tools Used
- **Antigravity (Google Gemini)**: Used as an AI pair-programming assistant inside the IDE throughout planning, TDD test authoring, Django/React implementation, and live end-to-end browser verification.

### How I Used AI
- **Requirements & Architecture Planning**: Mapped the PDF specification into a layered Python + Django + DRF architecture (`accounts`, `events`, `bookings`) and a React + Tailwind CSS SPA while staying strictly scoped to the specification.
- **TDD Workflow (Red-Green-Refactor)**: Generated initial failing `pytest` test cases for authentication, event CRUD/search, booking constraints, and cancellation rules, verified the failing Red phase before implementing the service and view layers, and refactored shared input validators (`events/validators.py`) while keeping all tests green.
- **Frontend & Verification**: Built accessible React + Tailwind components (`EventCard`, `SearchFilterBar`, `EventFormModal`, `AddSeatsModal`, `MyBookingsPage`) paired with Vitest + React Testing Library tests, and ran an automated headless Chrome walkthrough against the running Django + Vite servers to verify live behavior and capture screenshots.

### Reflection on AI Impact
- AI accelerated boilerplate setup across Django apps, serializers, and Tailwind layouts, freeing focus for business-rule edge cases such as atomic seat updates, frozen booking totals at booking time, whole-number ticket validation (rejecting booleans/floats), and role/ownership checks.
- Reviewing every generated change against actual test runs and live browser behavior caught environment-specific issues early—including Node 25's `localStorage` stub behavior in Vitest, modal label collisions in React Testing Library queries, and a missing favicon causing a 404 console error.
