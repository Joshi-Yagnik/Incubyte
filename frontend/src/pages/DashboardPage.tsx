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
import { formatPrice } from "../utils/format";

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
        text: `Booked ${booking.tickets} ${booking.tickets === 1 ? "ticket" : "tickets"} for ${booking.event.name} (${formatPrice(booking.totalPrice)}). Pass code: ${booking.ticketCode}.`,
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
      setFeedback({ type: "success", text: "Event deleted." });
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
      text: `Added ${seats} seats to "${updated.name}". ${updated.seatsAvailable} seats available.`,
    });
  };

  return (
    <main className="mx-auto max-w-[1280px] space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <section className="flex flex-col justify-between gap-4 rounded-[6px] border border-[#00462D] bg-[#00462D] p-5 text-white sm:flex-row sm:items-center sm:p-6">
        <div className="min-w-0">
          <h1 className="text-[28px] font-bold leading-[34px] tracking-[-0.5px] sm:text-[40px] sm:leading-[46px] sm:tracking-[-0.75px]">
            Upcoming events
          </h1>
          <p className="mt-1.5 text-sm text-[#95D4B2]">
            Browse concerts, conferences, sports, and theatre with live seat availability.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-[4px] border border-white/25 bg-white px-4 py-2.5 text-sm font-semibold text-[#00462D] transition duration-120 ease-out hover:bg-[#EAF3EB] sm:w-auto"
          >
            <CalendarPlus className="h-4 w-4" />
            Add event
          </button>
        )}
      </section>

      <SearchFilterBar onSearch={handleSearch} onReset={loadEvents} loading={loading} />

      {feedback && (
        <div
          role="status"
          className={`rounded-[4px] border px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? "border-[#0D5137]/25 bg-[#EAF3EB] text-[#003824]"
              : "border-[#BA1A1A]/30 bg-[#FFDAD6] text-[#93000A]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-64 animate-pulse rounded-[6px] border border-[#BFC9C1] bg-white p-5"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-[6px] border border-dashed border-[#BFC9C1] bg-white p-8 text-center sm:p-12">
          <p className="text-base font-semibold text-[#191C1A]">
            No upcoming events match your filters.
          </p>
          <p className="mt-1 text-sm text-[#404943]">
            Reset filters or check back for newly listed events.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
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
