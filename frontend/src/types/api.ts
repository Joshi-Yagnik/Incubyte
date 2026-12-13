export type UserRole = "user" | "admin";

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface EventItem {
  id: number;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
}

export interface EventPayload {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
}

export interface EventSearchFilters {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: string;
  maxPrice?: string;
}

export type BookingStatus = "confirmed" | "cancelled";

export interface BookingItem {
  id: number;
  userId: number;
  userName?: string;
  userEmail?: string;
  event: EventItem;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: BookingStatus;
  ticketCode: string;
  isUsed: boolean;
  checkedInAt: string | null;
}
