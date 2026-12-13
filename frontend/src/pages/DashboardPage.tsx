import { CalendarPlus, LayoutList, Map as MapIcon } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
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
import EventMapView from "../components/EventMapView";
import SearchFilterBar from "../components/SearchFilterBar";
import { useAuth } from "../context/AuthContext";
import type { EventItem, EventPayload, EventSearchFilters } from "../types/api";
import { computeDashboardMetrics } from "../utils/eventsMeta";
import { formatPrice } from "../utils/format";

interface DashboardPageProps {
  initialView?: "list" | "map";
}

export default function DashboardPage({ initialView = "list" }: DashboardPageProps) {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";

  const [events, setEvents] = useState<EventItem[]>([]);
  const [catalogForCounts, setCatalogForCounts] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [seatsEvent, setSeatsEvent] = useState<EventItem | null>(null);

  const isMapView = initialView === "map";

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const allData = await listEvents();
      setCatalogForCounts(allData);
      if (urlQuery.trim()) {
        const filtered = await searchEvents({ name: urlQuery.trim() });
        setEvents(filtered);
      } else {
        setEvents(allData);
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to load upcoming events.",
      });
    } finally {
      setLoading(false);
    }
  }, [urlQuery]);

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
      const syncSeats = (prev: EventItem[]) =>
        prev.map((ev) =>
          ev.id === eventId ? { ...ev, seatsAvailable: booking.event.seatsAvailable } : ev
        );
      setEvents(syncSeats);
      setCatalogForCounts(syncSeats);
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
    const appendSorted = (prev: EventItem[]) =>
      [...prev, created].sort(
        (a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime()
      );
    setEvents(appendSorted);
    setCatalogForCounts(appendSorted);
    setFeedback({ type: "success", text: `Event "${created.name}" created.` });
  };

  const handleUpdateEvent = async (payload: EventPayload) => {
    if (!editingEvent) return;
    const updated = await updateEvent(editingEvent.id, payload);
    const replaceUpdated = (prev: EventItem[]) =>
      prev.map((ev) => (ev.id === updated.id ? updated : ev));
    setEvents(replaceUpdated);
    setCatalogForCounts(replaceUpdated);
    setFeedback({ type: "success", text: `Event "${updated.name}" updated.` });
  };

  const handleDeleteEvent = async (eventId: number) => {
    setFeedback(null);
    try {
      await deleteEvent(eventId);
      const removeEvent = (prev: EventItem[]) => prev.filter((ev) => ev.id !== eventId);
      setEvents(removeEvent);
      setCatalogForCounts(removeEvent);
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
    const replaceUpdated = (prev: EventItem[]) =>
      prev.map((ev) => (ev.id === updated.id ? updated : ev));
    setEvents(replaceUpdated);
    setCatalogForCounts(replaceUpdated);
    setFeedback({
      type: "success",
      text: `Added ${seats} seats to "${updated.name}". ${updated.seatsAvailable} seats available.`,
    });
  };

  const displayMetrics = useMemo(() => computeDashboardMetrics(events), [events]);
  const catalogMetrics = useMemo(
    () => computeDashboardMetrics(catalogForCounts.length ? catalogForCounts : events),
    [catalogForCounts, events]
  );

  return (
    <main className="mx-auto w-full max-w-[1280px] space-y-5 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
      <section className="relative overflow-hidden rounded-[8px] border border-[#063A27] bg-gradient-to-r from-[#063A27] via-[#0B5037] to-[#126B4A] p-5 text-white shadow-sm sm:p-6">
        <svg
          aria-hidden="true"
          viewBox="0 0 800 180"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-15"
        >
          <path
            d="M0 140 Q220 40 460 110 T800 60 L800 180 L0 180 Z"
            fill="#6EE7B7"
          />
          <path
            d="M0 165 Q280 85 520 145 T800 110"
            fill="none"
            stroke="#A7F3D0"
            strokeWidth="2"
          />
        </svg>

        <div className="relative flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="min-w-0">
            <h1 className="text-[26px] font-bold leading-[32px] tracking-[-0.5px] sm:text-[34px] sm:leading-[40px] sm:tracking-[-0.75px]">
              {isMapView ? "Upcoming events — Map View" : "Upcoming events"}
            </h1>
            <p className="mt-1.5 text-sm text-[#BDE8D4]">
              {isMapView
                ? "Browse concerts, conferences, sports, and theatre by venue location across the city."
                : "Browse concerts, conferences, sports, and theatre with live seat availability."}
            </p>
            <div className="tabular-mono mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-white">
              <span>
                {`${displayMetrics.activeCount} Active ${displayMetrics.activeCount === 1 ? "Event" : "Events"}`}
              </span>
              <span aria-hidden="true" className="text-[#6EA890]">
                ·
              </span>
              <span>{`${displayMetrics.totalSeats.toLocaleString("en-IN")} Total Seats`}</span>
              <span aria-hidden="true" className="text-[#6EA890]">
                ·
              </span>
              <span>
                {`${displayMetrics.uniqueVenues} ${displayMetrics.uniqueVenues === 1 ? "Venue" : "Venues"}`}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Event view mode"
              className="inline-flex rounded-[6px] border border-white/20 bg-[#05291C]/60 p-1 backdrop-blur-sm"
            >
              <button
                type="button"
                aria-pressed={!isMapView}
                onClick={() => navigate(urlQuery ? `/?q=${encodeURIComponent(urlQuery)}` : "/")}
                className={`inline-flex items-center gap-1.5 rounded-[4px] px-3 py-1.5 text-xs font-semibold transition ${
                  !isMapView
                    ? "bg-white text-[#063A27] shadow-sm"
                    : "text-[#D1EFE0] hover:text-white"
                }`}
              >
                <LayoutList className="h-3.5 w-3.5" aria-hidden="true" />
                List View
              </button>
              <button
                type="button"
                aria-pressed={isMapView}
                onClick={() => navigate(urlQuery ? `/map?q=${encodeURIComponent(urlQuery)}` : "/map")}
                className={`inline-flex items-center gap-1.5 rounded-[4px] px-3 py-1.5 text-xs font-semibold transition ${
                  isMapView
                    ? "bg-white text-[#063A27] shadow-sm"
                    : "text-[#D1EFE0] hover:text-white"
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
                Map View
              </button>
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-[6px] border border-white/25 bg-white px-4 py-2 text-sm font-semibold text-[#00462D] shadow-sm transition duration-120 ease-out hover:bg-[#EAF3EB]"
              >
                <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                Add event
              </button>
            )}
          </div>
        </div>
      </section>

      <SearchFilterBar
        onSearch={handleSearch}
        onReset={() => {
          if (urlQuery) navigate(isMapView ? "/map" : "/");
          void loadEvents();
        }}
        loading={loading}
        categoryCounts={catalogMetrics.categoryCounts}
        initialNameQuery={urlQuery}
      />

      {feedback && (
        <div
          role="status"
          className={`rounded-[6px] border px-4 py-3 text-sm font-medium ${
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
              className="h-80 animate-pulse rounded-[8px] border border-[#C6D1CA] bg-white p-5"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-[8px] border border-dashed border-[#BFC9C1] bg-white p-8 text-center sm:p-12">
          <p className="text-base font-semibold text-[#191C1A]">
            No upcoming events match your filters.
          </p>
          <p className="mt-1 text-sm text-[#404943]">
            Reset filters or check back for newly listed events.
          </p>
        </div>
      ) : isMapView ? (
        <EventMapView
          events={events}
          onBook={handleBook}
          onRefreshArea={() => void loadEvents()}
        />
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
