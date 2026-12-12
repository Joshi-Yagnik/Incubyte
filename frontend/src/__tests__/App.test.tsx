import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import * as api from "../api/client";

vi.mock("../api/client", () => ({
  loginUser: vi.fn(),
  registerUser: vi.fn(),
  listEvents: vi.fn(),
  searchEvents: vi.fn(),
  createEvent: vi.fn(),
  updateEvent: vi.fn(),
  deleteEvent: vi.fn(),
  bookEvent: vi.fn(),
  addEventSeats: vi.fn(),
  getMyBookings: vi.fn(),
  cancelBooking: vi.fn(),
}));

const mockedApi = vi.mocked(api);

const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

describe("Event Ticket Booking SPA", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    window.history.pushState({}, "", "/");
  });

  it("allows a user to log in and displays upcoming events with proper Book button states", async () => {
    const user = userEvent.setup();
    mockedApi.loginUser.mockResolvedValue({
      token: "jwt-token-123",
      user: { id: 1, name: "Alice", email: "alice@example.com", role: "user" },
    });
    mockedApi.listEvents.mockResolvedValue([
      {
        id: 10,
        eventCode: "CON-01",
        name: "Indie Rock Fest",
        venue: "Skyline Arena",
        category: "concert",
        dateTime: futureDate,
        ticketPrice: 80,
        seatsAvailable: 12,
      },
      {
        id: 11,
        eventCode: "SOL-02",
        name: "Sold Out Gala",
        venue: "Grand Hall",
        category: "theatre",
        dateTime: futureDate,
        ticketPrice: 150,
        seatsAvailable: 0,
      },
      {
        id: 12,
        eventCode: "PST-03",
        name: "Started Expo",
        venue: "Expo Center",
        category: "conference",
        dateTime: pastDate,
        ticketPrice: 40,
        seatsAvailable: 20,
      },
    ]);

    render(<App />);

    await user.type(screen.getByLabelText(/email/i), "alice@example.com");
    await user.type(screen.getByLabelText(/password/i), "Password123!");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    expect(await screen.findByText("Indie Rock Fest")).toBeInTheDocument();
    expect(screen.getByText("Sold Out Gala")).toBeInTheDocument();
    expect(screen.getByText("Started Expo")).toBeInTheDocument();

    const bookButtons = screen.getAllByRole("button", { name: /book|sold out|started/i });
    expect(bookButtons[0]).toBeEnabled();
    expect(bookButtons[1]).toBeDisabled();
    expect(bookButtons[2]).toBeDisabled();

    // Standard user must not see Admin controls
    expect(screen.queryByRole("button", { name: /add event/i })).not.toBeInTheDocument();
  });

  it("supports searching events and booking tickets", async () => {
    const user = userEvent.setup();
    localStorage.setItem("auth_token", "jwt-token-123");
    localStorage.setItem(
      "auth_user",
      JSON.stringify({ id: 1, name: "Alice", email: "alice@example.com", role: "user" })
    );

    const sampleEvent = {
      id: 10,
      eventCode: "CON-01",
      name: "Jazz Evening",
      venue: "Blue Note",
      category: "concert",
      dateTime: futureDate,
      ticketPrice: 65,
      seatsAvailable: 8,
    };

    mockedApi.listEvents.mockResolvedValue([sampleEvent]);
    mockedApi.searchEvents.mockResolvedValue([sampleEvent]);
    mockedApi.bookEvent.mockResolvedValue({
      id: 99,
      userId: 1,
      event: { ...sampleEvent, seatsAvailable: 6 },
      tickets: 2,
      totalPrice: 130,
      bookedAt: new Date().toISOString(),
      status: "confirmed",
    });

    render(<App />);
    expect(await screen.findByText("Jazz Evening")).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText(/search by event name/i), "Jazz");
    await user.click(screen.getByRole("button", { name: /^search$/i }));
    await waitFor(() =>
      expect(mockedApi.searchEvents).toHaveBeenCalledWith(expect.objectContaining({ name: "Jazz" }))
    );

    const qtyInput = screen.getByLabelText(/tickets for jazz evening/i);
    await user.clear(qtyInput);
    await user.type(qtyInput, "2");
    await user.click(screen.getByRole("button", { name: /book/i }));

    await waitFor(() => expect(mockedApi.bookEvent).toHaveBeenCalledWith(10, 2));
    expect(await screen.findByText(/booked 2 ticket/i)).toBeInTheDocument();
  });

  it("renders My Bookings and shows Cancel only for cancellable bookings", async () => {
    const user = userEvent.setup();
    localStorage.setItem("auth_token", "jwt-token-123");
    localStorage.setItem(
      "auth_user",
      JSON.stringify({ id: 1, name: "Alice", email: "alice@example.com", role: "user" })
    );
    window.history.pushState({}, "", "/bookings");

    mockedApi.getMyBookings.mockResolvedValue([
      {
        id: 1,
        userId: 1,
        tickets: 2,
        totalPrice: 160,
        bookedAt: new Date().toISOString(),
        status: "confirmed",
        event: {
          id: 10,
          eventCode: "FUT-1",
          name: "Upcoming Symphony",
          venue: "Opera House",
          category: "concert",
          dateTime: futureDate,
          ticketPrice: 80,
          seatsAvailable: 20,
        },
      },
      {
        id: 2,
        userId: 1,
        tickets: 1,
        totalPrice: 50,
        bookedAt: new Date().toISOString(),
        status: "cancelled",
        event: {
          id: 11,
          eventCode: "CAN-2",
          name: "Cancelled Comedy",
          venue: "Laugh Club",
          category: "theatre",
          dateTime: futureDate,
          ticketPrice: 50,
          seatsAvailable: 15,
        },
      },
      {
        id: 3,
        userId: 1,
        tickets: 1,
        totalPrice: 40,
        bookedAt: pastDate,
        status: "confirmed",
        event: {
          id: 12,
          eventCode: "OLD-3",
          name: "Past Conference",
          venue: "Tech Hub",
          category: "conference",
          dateTime: pastDate,
          ticketPrice: 40,
          seatsAvailable: 10,
        },
      },
    ]);
    mockedApi.cancelBooking.mockResolvedValue({
      id: 1,
      userId: 1,
      tickets: 2,
      totalPrice: 160,
      bookedAt: new Date().toISOString(),
      status: "cancelled",
      event: {
        id: 10,
        eventCode: "FUT-1",
        name: "Upcoming Symphony",
        venue: "Opera House",
        category: "concert",
        dateTime: futureDate,
        ticketPrice: 80,
        seatsAvailable: 22,
      },
    });

    render(<App />);
    expect(await screen.findByText("Upcoming Symphony")).toBeInTheDocument();
    expect(screen.getByText("Cancelled Comedy")).toBeInTheDocument();
    expect(screen.getByText("Past Conference")).toBeInTheDocument();

    const cancelButtons = screen.getAllByRole("button", { name: /^cancel booking$/i });
    expect(cancelButtons).toHaveLength(1);

    await user.click(cancelButtons[0]);
    await waitFor(() => expect(mockedApi.cancelBooking).toHaveBeenCalledWith(1));
  });

  it("shows Admin controls for adding, editing, deleting events, and adding seats", async () => {
    const user = userEvent.setup();
    localStorage.setItem("auth_token", "admin-jwt");
    localStorage.setItem(
      "auth_user",
      JSON.stringify({ id: 9, name: "System Admin", email: "admin@eventbook.local", role: "admin" })
    );

    mockedApi.listEvents.mockResolvedValue([
      {
        id: 21,
        eventCode: "ADM-1",
        name: "Tech Summit",
        venue: "Convention Hall",
        category: "conference",
        dateTime: futureDate,
        ticketPrice: 120,
        seatsAvailable: 50,
      },
    ]);
    mockedApi.addEventSeats.mockResolvedValue({
      id: 21,
      eventCode: "ADM-1",
      name: "Tech Summit",
      venue: "Convention Hall",
      category: "conference",
      dateTime: futureDate,
      ticketPrice: 120,
      seatsAvailable: 100,
    });

    render(<App />);
    expect(await screen.findByText("Tech Summit")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /add event/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^edit$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^delete$/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /add seats/i }));
    const seatsInput = screen.getByLabelText(/seats to add/i);
    await user.clear(seatsInput);
    await user.type(seatsInput, "50");
    await user.click(screen.getByRole("button", { name: /confirm seats/i }));

    await waitFor(() => expect(mockedApi.addEventSeats).toHaveBeenCalledWith(21, 50));
  });
});
