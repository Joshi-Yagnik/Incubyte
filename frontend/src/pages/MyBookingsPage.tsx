import { CalendarClock, MapPin, Ticket, XCircle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { cancelBooking, getMyBookings } from "../api/client";
import type { BookingItem } from "../types/api";
import { formatConciseDate, formatPrice } from "../utils/format";

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getMyBookings();
      setBookings(data);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to load your bookings.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const handleCancel = async (bookingId: number) => {
    setFeedback(null);
    setCancellingId(bookingId);
    try {
      const updated = await cancelBooking(bookingId);
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? updated : b)));
      setFeedback({
        type: "success",
        text: `Booking for "${updated.event.name}" cancelled and ${updated.tickets} ${updated.tickets === 1 ? "ticket" : "tickets"} returned to seats available.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Unable to cancel booking.",
      });
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <main className="mx-auto max-w-[1280px] space-y-6 px-6 py-8 lg:px-8">
      <section className="border-b border-[#BFC9C1] pb-5">
        <h1 className="text-[28px] font-bold leading-[34px] tracking-[-0.4px] text-[#191C1A]">
          My bookings
        </h1>
        <p className="mt-1 text-sm text-[#404943]">
          Review confirmed tickets or cancel upcoming bookings before the event starts.
        </p>
      </section>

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
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-[6px] border border-[#BFC9C1] bg-white p-5"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-[6px] border border-dashed border-[#BFC9C1] bg-white p-12 text-center">
          <Ticket className="mx-auto mb-3 h-10 w-10 text-[#707973]" />
          <p className="text-base font-semibold text-[#191C1A]">You have no bookings yet.</p>
          <p className="mt-1 text-sm text-[#404943]">
            Open the Events dashboard to book tickets for an upcoming event.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const eventStarted = new Date(booking.event.dateTime).getTime() <= Date.now();
            const canCancel = booking.status === "confirmed" && !eventStarted;

            return (
              <article
                key={booking.id}
                className="flex flex-col justify-between gap-4 rounded-[6px] border border-[#BFC9C1] bg-white p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="tabular-mono rounded-[4px] border border-[#DBE5DD] bg-[#F2F4F0] px-2 py-0.5 text-[11px] font-medium text-[#404943]">
                      {booking.event.eventCode}
                    </span>
                    <span
                      className={`rounded-[4px] px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        booking.status === "confirmed"
                          ? "bg-[#EAF3EB] text-[#003824]"
                          : "bg-[#FFDAD6] text-[#93000A]"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <h2 className="text-lg font-semibold text-[#191C1A]">{booking.event.name}</h2>

                  <div className="flex flex-wrap gap-4 text-[13px] text-[#404943]">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-[#707973]" />
                      {booking.event.venue}
                    </span>
                    <span className="tabular-mono inline-flex items-center gap-1.5">
                      <CalendarClock className="h-4 w-4 text-[#707973]" />
                      {formatConciseDate(booking.event.dateTime)}
                    </span>
                  </div>

                  <p className="tabular-mono text-xs text-[#707973]">
                    Booked {formatConciseDate(booking.bookedAt)}
                  </p>
                </div>

                <div className="flex flex-col items-start gap-3 sm:items-end">
                  <div className="text-left sm:text-right">
                    <p className="tabular-mono text-sm text-[#404943]">
                      {booking.tickets} {booking.tickets === 1 ? "ticket" : "tickets"}
                    </p>
                    <p className="tabular-mono text-lg font-semibold text-[#191C1A]">
                      {formatPrice(booking.totalPrice)}
                    </p>
                  </div>

                  {canCancel && (
                    <button
                      type="button"
                      disabled={cancellingId === booking.id}
                      onClick={() => handleCancel(booking.id)}
                      className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#BA1A1A]/30 bg-[#FFEDEC] px-3.5 py-2 text-sm font-semibold text-[#BA1A1A] transition duration-120 ease-out hover:bg-[#BA1A1A] hover:text-white disabled:opacity-60"
                    >
                      <XCircle className="h-4 w-4" />
                      {cancellingId === booking.id ? "Cancelling..." : "Cancel booking"}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
