import { CalendarPlus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  addEventSeats,
  bookEvent,
  createEvent,
  deleteEvent,
  listEvents,
  searchEvents,
  updateEvent,
} from "../api/client";
import AddSeatsModal from "../components/AddSeatsModal";
import EventCard from "../components/EventCard";
import EventFormModal from "../components/EventFormModal";
import SearchFilterBar from "../components/SearchFilterBar";
import { useAuth } from "../context/AuthContext";
import type { EventItem, EventPayload, EventSearchFilters } from "../types/api";

export default function DashboardPage() {
  const { isAdmin } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [seatsEvent, setSeatsEvent] = useState<EventItem | null>(null);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listEvents();
      setEvents(data);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to load upcoming events.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  const handleSearch = async (filters: EventSearchFilters) => {
    setLoading(true);
    setFeedback(null);
    try {
      const data = await searchEvents(filters);
      setEvents(data);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Search failed.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async (eventId: number, tickets: number) => {
    setFeedback(null);
    try {
      const booking = await bookEvent(eventId, tickets);
      setEvents((prev) =>
        prev.map((ev) =>
          ev.id === eventId ? { ...ev, seatsAvailable: booking.event.seatsAvailable } : ev
        )
      );
      setFeedback({
        type: "success",
        text: `Successfully booked ${booking.tickets} ticket(s) for ${booking.event.name} ($${Number(booking.totalPrice).toFixed(2)}).`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Booking failed.",
      });
    }
  };

  const handleCreateEvent = async (payload: EventPayload) => {
    const created = await createEvent(payload);
    setEvents((prev) =>
      [...prev, created].sort(
        (a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime()
      )
    );
    setFeedback({ type: "success", text: `Event "${created.name}" created.` });
  };

  const handleUpdateEvent = async (payload: EventPayload) => {
    if (!editingEvent) return;
    const updated = await updateEvent(editingEvent.id, payload);
    setEvents((prev) => prev.map((ev) => (ev.id === updated.id ? updated : ev)));
    setFeedback({ type: "success", text: `Event "${updated.name}" updated.` });
  };

  const handleDeleteEvent = async (eventId: number) => {
    setFeedback(null);
    try {
      await deleteEvent(eventId);
      setEvents((prev) => prev.filter((ev) => ev.id !== eventId));
      setFeedback({ type: "success", text: "Event deleted successfully." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Delete failed.",
      });
    }
  };

  const handleAddSeats = async (eventId: number, seats: number) => {
    const updated = await addEventSeats(eventId, seats);
    setEvents((prev) => prev.map((ev) => (ev.id === updated.id ? updated : ev)));
    setFeedback({
      type: "success",
      text: `Added ${seats} seat(s) to "${updated.name}". Now ${updated.seatsAvailable} available.`,
    });
  };

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white shadow-md">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Upcoming Events</h1>
          <p className="mt-1 text-sm text-indigo-100">
            Discover concerts, conferences, sports, and theatre shows near you.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
          >
            <CalendarPlus className="h-4 w-4" />
            Add Event
          </button>
        )}
      </div>

      <SearchFilterBar onSearch={handleSearch} onReset={loadEvents} loading={loading} />

      {feedback && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white p-5" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-medium text-slate-700">No upcoming events match your search.</p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your filters or check back later for new listings.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {events.map((ev) => (
            <EventCard
              key={ev.id}
              event={ev}
              isAdmin={isAdmin}
              onBook={handleBook}
              onEdit={setEditingEvent}
              onDelete={handleDeleteEvent}
              onAddSeats={setSeatsEvent}
            />
          ))}
        </div>
      )}

      {showCreateModal && (
        <EventFormModal onClose={() => setShowCreateModal(false)} onSubmit={handleCreateEvent} />
      )}

      {editingEvent && (
        <EventFormModal
          event={editingEvent}
          onClose={() => setEditingEvent(null)}
          onSubmit={handleUpdateEvent}
        />
      )}

      {seatsEvent && (
        <AddSeatsModal
          event={seatsEvent}
          onClose={() => setSeatsEvent(null)}
          onSubmit={handleAddSeats}
        />
      )}
    </main>
  );
}
