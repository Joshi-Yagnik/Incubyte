import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import * as api from "../api/client";
import { formatPrice } from "../utils/format";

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
  getAllPasses: vi.fn(),
  scanTicketPass: vi.fn(),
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
    await user.type(screen.getByLabelText(/^password$/i), "Password123!");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    expect(await screen.findByText("Indie Rock Fest")).toBeInTheDocument();
    expect(screen.getByText("Sold Out Gala")).toBeInTheDocument();
    expect(screen.getByText("Started Expo")).toBeInTheDocument();
    expect(screen.getByText("₹80.00")).toBeInTheDocument();
    expect(screen.getByLabelText(/min price \(₹\)/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/max price \(₹\)/i)).toBeInTheDocument();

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
      ticketCode: "48291037",
      isUsed: false,
      checkedInAt: null,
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
        ticketCode: "11223344",
        isUsed: false,
        checkedInAt: null,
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
        ticketCode: "55667788",
        isUsed: false,
        checkedInAt: null,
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
        ticketCode: "99887766",
        isUsed: false,
        checkedInAt: null,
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
      {
        id: 4,
        userId: 1,
        tickets: 1,
        totalPrice: 95,
        bookedAt: new Date().toISOString(),
        status: "confirmed",
        ticketCode: "77665544",
        isUsed: true,
        checkedInAt: new Date().toISOString(),
        event: {
          id: 13,
          eventCode: "USED-4",
          name: "Checked In Gala",
          venue: "Grand Ballroom",
          category: "concert",
          dateTime: futureDate,
          ticketPrice: 95,
          seatsAvailable: 5,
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
      ticketCode: "11223344",
      isUsed: false,
      checkedInAt: null,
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
    expect(screen.getByText("Checked In Gala")).toBeInTheDocument();
    expect(screen.getByText("11223344")).toBeInTheDocument();
    expect(screen.getByText("₹160.00")).toBeInTheDocument();

    // Open QR pass modal for confirmed booking
    await user.click(screen.getAllByRole("button", { name: /view qr pass/i })[0]);
    const qrDialog = screen.getByRole("dialog", { name: /stagepass entry ticket/i });
    expect(within(qrDialog).getByText("11223344")).toBeInTheDocument();
    expect(qrDialog.querySelector("svg")).toBeInTheDocument();
    await user.click(within(qrDialog).getByRole("button", { name: /close ticket pass/i }));

    // Only the unused confirmed upcoming booking has a Cancel booking button
    const cancelButtons = screen.getAllByRole("button", { name: /^cancel booking$/i });
    expect(cancelButtons).toHaveLength(1);

    await user.click(cancelButtons[0]);
    const cancelDialog = screen.getByRole("dialog", { name: /cancel booking\?/i });
    await user.click(within(cancelDialog).getByRole("button", { name: /confirm cancellation/i }));
    await waitFor(() => expect(mockedApi.cancelBooking).toHaveBeenCalledWith(1));

    // Filter tabs work cleanly
    await user.click(screen.getByRole("button", { name: /^cancelled$/i }));
    expect(screen.getByText("Upcoming Symphony")).toBeInTheDocument();
    expect(screen.queryByText("Past Conference")).not.toBeInTheDocument();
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

  it("allows new user registration from the register page", async () => {
    const user = userEvent.setup();
    window.history.pushState({}, "", "/register");
    mockedApi.registerUser.mockResolvedValue({
      token: "new-user-jwt",
      user: { id: 5, name: "New Member", email: "member@example.com", role: "user" },
    });
    mockedApi.listEvents.mockResolvedValue([]);

    render(<App />);
    await user.type(screen.getByLabelText(/full name/i), "New Member");
    await user.type(screen.getByLabelText(/email/i), "member@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "Secret123!");
    await user.click(screen.getByRole("button", { name: /^register$/i }));

    await waitFor(() =>
      expect(mockedApi.registerUser).toHaveBeenCalledWith(
        "New Member",
        "member@example.com",
        "Secret123!"
      )
    );
    expect(await screen.findByRole("heading", { name: /upcoming events/i })).toBeInTheDocument();
  });

  it("allows admin to create, edit, and delete an event through modals", async () => {
    const user = userEvent.setup();
    localStorage.setItem("auth_token", "admin-jwt");
    localStorage.setItem(
      "auth_user",
      JSON.stringify({ id: 9, name: "System Admin", email: "admin@eventbook.local", role: "admin" })
    );

    const createdEvent = {
      id: 30,
      eventCode: "NEW-30",
      name: "Winter Gala",
      venue: "City Hall",
      category: "concert",
      dateTime: futureDate,
      ticketPrice: 75,
      seatsAvailable: 120,
    };
    mockedApi.listEvents.mockResolvedValue([]);
    mockedApi.createEvent.mockResolvedValue(createdEvent);
    mockedApi.updateEvent.mockResolvedValue({ ...createdEvent, name: "Winter Gala Deluxe" });
    mockedApi.deleteEvent.mockResolvedValue(undefined);

    render(<App />);
    await user.click(await screen.findByRole("button", { name: /add event/i }));
    const createDialog = screen.getByRole("dialog", { name: /create new event/i });
    expect(within(createDialog).getByLabelText(/ticket price \(₹\)/i)).toBeInTheDocument();
    await user.type(within(createDialog).getByLabelText(/event code/i), "NEW-30");
    await user.type(within(createDialog).getByLabelText(/event name/i), "Winter Gala");
    await user.type(within(createDialog).getByLabelText(/^venue$/i), "City Hall");
    await user.click(within(createDialog).getByRole("button", { name: /create event/i }));

    expect(await screen.findByText("Winter Gala")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^edit$/i }));
    const editDialog = screen.getByRole("dialog", { name: /edit event/i });
    const nameInput = within(editDialog).getByLabelText(/event name/i);
    await user.clear(nameInput);
    await user.type(nameInput, "Winter Gala Deluxe");
    await user.click(within(editDialog).getByRole("button", { name: /save changes/i }));

    expect(await screen.findByText("Winter Gala Deluxe")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^delete$/i }));
    await user.click(screen.getByRole("button", { name: /^confirm$/i }));

    await waitFor(() => expect(mockedApi.deleteEvent).toHaveBeenCalledWith(30));
    await waitFor(() => expect(screen.queryByText("Winter Gala Deluxe")).not.toBeInTheDocument());
  });

  it("replaces My bookings with Camera scanner for admin users and verifies QR ticket codes once", async () => {
    const user = userEvent.setup();
    localStorage.setItem("auth_token", "admin-jwt");
    localStorage.setItem(
      "auth_user",
      JSON.stringify({ id: 9, name: "System Admin", email: "admin@eventbook.local", role: "admin" })
    );

    const passRecord = {
      id: 50,
      userId: 3,
      userName: "Elena Vance",
      userEmail: "elena@example.com",
      tickets: 2,
      totalPrice: 170,
      bookedAt: new Date().toISOString(),
      status: "confirmed" as const,
      ticketCode: "84920317",
      isUsed: false,
      checkedInAt: null,
      event: {
        id: 10,
        eventCode: "CON-2027",
        name: "Symphony Under the Stars",
        venue: "Royal Albert Hall",
        category: "concert",
        dateTime: futureDate,
        ticketPrice: 85,
        seatsAvailable: 148,
      },
    };

    mockedApi.listEvents.mockResolvedValue([]);
    mockedApi.getAllPasses.mockResolvedValue([passRecord]);
    mockedApi.scanTicketPass.mockResolvedValue({
      ...passRecord,
      isUsed: true,
      checkedInAt: new Date().toISOString(),
    });

    render(<App />);
    expect(await screen.findByRole("heading", { name: /upcoming events/i })).toBeInTheDocument();

    // Admin must NOT see My bookings, and MUST see Camera scanner
    expect(screen.queryByRole("link", { name: /my bookings/i })).not.toBeInTheDocument();
    const scannerLink = screen.getByRole("link", { name: /camera scanner/i });
    await user.click(scannerLink);

    expect(await screen.findByRole("heading", { name: /camera ticket scanner/i })).toBeInTheDocument();
    expect(await screen.findByText("84920317")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /start camera/i })).toBeInTheDocument();

    await user.type(screen.getByLabelText(/ticket code/i), "84920317");
    await user.click(screen.getByRole("button", { name: /verify & check in/i }));

    await waitFor(() => expect(mockedApi.scanTicketPass).toHaveBeenCalledWith("84920317"));
    expect(await screen.findByText(/entry confirmed/i)).toBeInTheDocument();
  });

  it("provides an accessible mobile navigation menu toggle for small screens", async () => {
    const user = userEvent.setup();
    localStorage.setItem("auth_token", "jwt-token-123");
    localStorage.setItem(
      "auth_user",
      JSON.stringify({ id: 1, name: "Alice", email: "alice@example.com", role: "user" })
    );
    mockedApi.listEvents.mockResolvedValue([]);

    render(<App />);
    expect(await screen.findByRole("heading", { name: /upcoming events/i })).toBeInTheDocument();
    expect(screen.getByRole("complementary", { name: /sidebar/i })).toBeInTheDocument();

    const menuButton = screen.getByRole("button", { name: /toggle navigation menu/i });
    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    await user.click(menuButton);
    expect(menuButton).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("navigation", { name: /mobile navigation/i })).toBeInTheDocument();
  });

  it("supports Login As quick admin fill and password visibility toggle on the login page", async () => {
    const user = userEvent.setup();
    render(<App />);

    const passwordInput = screen.getByLabelText(/^password$/i) as HTMLInputElement;
    expect(passwordInput.type).toBe("password");

    await user.click(screen.getByRole("button", { name: /show password/i }));
    expect(passwordInput.type).toBe("text");

    await user.click(screen.getByRole("button", { name: /^admin$/i }));
    expect((screen.getByLabelText(/email/i) as HTMLInputElement).value).toBe(
      "admin@eventbook.local"
    );
    expect(passwordInput.value).toBe("Admin@12345");
  });

  it("formats ticket prices in Indian Rupees with en-IN grouping", () => {
    expect(formatPrice(85)).toBe("₹85.00");
    expect(formatPrice("1250.5")).toBe("₹1,250.50");
    expect(formatPrice(100000)).toBe("₹1,00,000.00");
    expect(formatPrice("invalid")).toBe("₹0.00");
  });

  it("renders event category artwork, seat progress bar, quantity steppers, and breadcrumb bar", async () => {
    const user = userEvent.setup();
    localStorage.setItem("auth_token", "jwt-token-123");
    localStorage.setItem(
      "auth_user",
      JSON.stringify({ id: 1, name: "Priya", email: "priya@example.com", role: "user" })
    );
    mockedApi.listEvents.mockResolvedValue([
      {
        id: 10,
        eventCode: "CON-2026",
        name: "Symphony Under the Stars",
        venue: "Royal Albert Hall",
        category: "concert",
        dateTime: futureDate,
        ticketPrice: 85,
        seatsAvailable: 10,
      },
    ]);

    render(<App />);
    expect(await screen.findByText("Symphony Under the Stars")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: /breadcrumb/i })).toBeInTheDocument();
    expect(screen.getByText(/1\s+active\s+event/i)).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /symphony under the stars/i })).toHaveAttribute(
      "src",
      "/images/concert.jpg"
    );
    expect(screen.getByRole("progressbar")).toBeInTheDocument();

    const qtyInput = screen.getByLabelText(/tickets for symphony under the stars/i) as HTMLInputElement;
    expect(qtyInput.value).toBe("1");
    await user.click(
      screen.getByRole("button", { name: /increase quantity for symphony under the stars/i })
    );
    expect(qtyInput.value).toBe("2");
    await user.click(
      screen.getByRole("button", { name: /decrease quantity for symphony under the stars/i })
    );
    expect(qtyInput.value).toBe("1");
  });

  it("switches to interactive Event Map View with clickable venue pins, directions, and booking", async () => {
    const user = userEvent.setup();
    localStorage.setItem("auth_token", "jwt-token-123");
    localStorage.setItem(
      "auth_user",
      JSON.stringify({ id: 1, name: "Priya", email: "priya@example.com", role: "user" })
    );

    const events = [
      {
        id: 10,
        eventCode: "CON-2026",
        name: "Symphony Under the Stars",
        venue: "Royal Albert Hall",
        category: "concert",
        dateTime: futureDate,
        ticketPrice: 85,
        seatsAvailable: 150,
      },
      {
        id: 20,
        eventCode: "THR-2027",
        name: "The Glass Conservatory",
        venue: "Geary Stage Theatre",
        category: "theatre",
        dateTime: futureDate,
        ticketPrice: 64,
        seatsAvailable: 75,
      },
    ];
    mockedApi.listEvents.mockResolvedValue(events);
    mockedApi.bookEvent.mockResolvedValue({
      id: 77,
      userId: 1,
      event: { ...events[1], seatsAvailable: 74 },
      tickets: 1,
      totalPrice: 64,
      bookedAt: new Date().toISOString(),
      status: "confirmed",
      ticketCode: "77889900",
      isUsed: false,
      checkedInAt: null,
    });

    render(<App />);
    expect(await screen.findByText("Symphony Under the Stars")).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: /event map/i }));
    expect(
      await screen.findByRole("heading", { name: /upcoming events — map view/i })
    ).toBeInTheDocument();

    const mapRegion = screen.getByRole("region", { name: /interactive venue map/i });
    expect(mapRegion).toBeInTheDocument();

    await user.click(within(mapRegion).getByRole("button", { name: /the glass conservatory/i }));
    const popup = screen.getByRole("region", { name: /selected venue details/i });
    expect(within(popup).getByText(/₹64\.00/i)).toBeInTheDocument();
    expect(within(popup).getByRole("link", { name: /get directions/i })).toHaveAttribute(
      "href",
      expect.stringContaining("Geary%20Stage%20Theatre")
    );

    await user.click(within(popup).getByRole("button", { name: /book tickets/i }));
    await waitFor(() => expect(mockedApi.bookEvent).toHaveBeenCalledWith(20, 1));
  });
});
