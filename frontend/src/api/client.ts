import type {
  AuthResponse,
  BookingItem,
  EventItem,
  EventPayload,
  EventSearchFilters,
} from "../types/api";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "";

function getToken(): string | null {
  return localStorage.getItem("auth_token");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof data?.error === "string"
        ? data.error
        : typeof data?.detail === "string"
          ? data.detail
          : `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data as T;
}

export function registerUser(name: string, email: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

export function loginUser(email: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function listEvents(): Promise<EventItem[]> {
  return request<EventItem[]>("/api/events");
}

export function searchEvents(filters: EventSearchFilters): Promise<EventItem[]> {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      params.set(key, String(value).trim());
    }
  });
  const query = params.toString();
  return request<EventItem[]>(`/api/events/search${query ? `?${query}` : ""}`);
}

export function createEvent(payload: EventPayload): Promise<EventItem> {
  return request<EventItem>("/api/events", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateEvent(id: number, payload: Partial<EventPayload>): Promise<EventItem> {
  return request<EventItem>(`/api/events/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteEvent(id: number): Promise<void> {
  return request<void>(`/api/events/${id}`, {
    method: "DELETE",
  });
}

export function bookEvent(id: number, tickets: number): Promise<BookingItem> {
  return request<BookingItem>(`/api/events/${id}/book`, {
    method: "POST",
    body: JSON.stringify({ tickets }),
  });
}

export function addEventSeats(id: number, seats: number): Promise<EventItem> {
  return request<EventItem>(`/api/events/${id}/add-seats`, {
    method: "POST",
    body: JSON.stringify({ seats }),
  });
}

export function getMyBookings(): Promise<BookingItem[]> {
  return request<BookingItem[]>("/api/bookings/me");
}

export function cancelBooking(id: number): Promise<BookingItem> {
  return request<BookingItem>(`/api/bookings/${id}/cancel`, {
    method: "POST",
  });
}

export function getAllPasses(): Promise<BookingItem[]> {
  return request<BookingItem[]>("/api/bookings/passes");
}

export function scanTicketPass(ticketCode: string): Promise<BookingItem> {
  return request<BookingItem>("/api/bookings/scan", {
    method: "POST",
    body: JSON.stringify({ ticketCode }),
  });
}
