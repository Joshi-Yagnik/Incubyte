import { CalendarClock, MapPin, QrCode, Ticket, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { cancelBooking, getMyBookings } from "../api/client";
import QRPassModal from "../components/QRPassModal";
import { useAuth } from "../context/AuthContext";
import type { BookingItem } from "../types/api";
import { formatConciseDate, formatPrice } from "../utils/format";

type BookingFilter = "all" | "confirmed" | "cancelled";

export default function MyBookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<BookingFilter>("all");
  const [pendingCancel, setPendingCancel] = useState<BookingItem | null>(null);
  const [selectedPass, setSelectedPass] = useState<BookingItem | null>(null);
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

  const filteredBookings = useMemo(() => {
    if (statusFilter === "all") return bookings;
    return bookings.filter((b) => b.status === statusFilter);
  }, [bookings, statusFilter]);

  const handleConfirmCancel = async () => {
    if (!pendingCancel) return;
    const bookingId = pendingCancel.id;
    setFeedback(null);
    setCancellingId(bookingId);
    try {
      const updated = await cancelBooking(bookingId);
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? updated : b)));
      setFeedback({
        type: "success",
        text: `Booking BKG-${updated.id} for "${updated.event.name}" cancelled and ${updated.tickets} ${updated.tickets === 1 ? "ticket" : "tickets"} returned to seats available.`,
      });
      setPendingCancel(null);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Unable to cancel booking.",
      });
    } finally {
      setCancellingId(null);
    }
  };

  const tabs: { value: BookingFilter; label: string }[] = [
    { value: "all", label: "All bookings" },
    { value: "confirmed", label: "Confirmed" },
    { value: "cancelled", label: "Cancelled" },
  ];

  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="flex flex-col gap-1">
          <h1 className="text-[28px] font-bold leading-[34px] tracking-[-0.5px] text-[#191C1A] md:text-[40px] md:leading-[46px] md:tracking-[-0.75px]">
            My bookings
          </h1>
          <p className="text-base text-[#404943]">
            View your single-use QR entry passes or cancel unused bookings before an event starts.
          </p>
        </div>

        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter bookings by status"
        >
          {tabs.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(tab.value)}
                className={`inline-flex min-h-8 items-center justify-center rounded-full px-4 py-1 text-xs font-semibold transition-colors duration-120 ease-out ${
                  active
                    ? "bg-[#00462D] text-white"
                    : "border border-[#BFC9C1] bg-white text-[#404943] hover:bg-[#F2F4F0]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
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
        <div className="flex flex-col gap-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-[6px] border border-[#BFC9C1] bg-white p-6"
            />
          ))}
        </div>
      ) : filteredBookings.length === 0 ? (
        <section className="flex flex-col items-center gap-4 rounded-[6px] border border-[#BFC9C1] bg-white p-8 text-center">
          <Ticket className="h-9 w-9 text-[#404943]" aria-hidden="true" />
          <div className="flex max-w-md flex-col gap-1">
            <h2 className="text-lg font-semibold text-[#191C1A]">No bookings in this view</h2>
            <p className="text-sm text-[#404943]">
              Switch filters or browse upcoming events to reserve seats.
            </p>
          </div>
        </section>
      ) : (
        <section aria-label="Booking records" className="flex flex-col gap-4">
          {filteredBookings.map((booking) => {
            const eventStarted = new Date(booking.event.dateTime).getTime() <= Date.now();
            const isCancelled = booking.status === "cancelled";
            const canCancel = !isCancelled && !booking.isUsed && !eventStarted;
            const unitPriceAtBooking =
              booking.tickets > 0 ? Number(booking.totalPrice) / booking.tickets : 0;

            return (
              <article
                key={booking.id}
                className="grid grid-cols-1 items-center gap-4 rounded-[6px] border border-[#BFC9C1] bg-white p-4 sm:gap-6 lg:grid-cols-12 lg:p-6"
              >
                <div className="flex min-w-0 items-start gap-4 lg:col-span-6">
                  <div className="hidden h-20 w-24 shrink-0 flex-col items-center justify-center gap-1 rounded-[4px] border border-[#BFC9C1] bg-[#F2F4F0] text-center sm:flex">
                    <QrCode className="h-5 w-5 text-[#00462D]" aria-hidden="true" />
                    <span className="tabular-mono text-[11px] font-medium text-[#191C1A]">
                      {booking.ticketCode}
                    </span>
                  </div>

                  <div className="min-w-0 flex flex-1 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="tabular-mono text-[13px] font-medium text-[#404943]">
                        BKG-{booking.id} · {booking.event.eventCode}
                      </span>
                      <span
                        className={`rounded-[4px] px-2 py-0.5 text-xs font-semibold capitalize ${
                          isCancelled
                            ? "bg-[#FFDAD6] text-[#93000A]"
                            : "bg-[#EAF3EB] text-[#003824]"
                        }`}
                      >
                        {booking.status}
                      </span>
                      {booking.isUsed && (
                        <span className="rounded-[4px] bg-[#FFEDE3] px-2 py-0.5 text-xs font-semibold text-[#6E3900]">
                          Checked in
                        </span>
                      )}
                    </div>

                    <h2 className="break-words text-base font-semibold leading-[22px] text-[#191C1A]">
                      {booking.event.name}
                    </h2>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#404943]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#707973]" aria-hidden="true" />
                        {booking.event.venue}
                      </span>
                      <span className="tabular-mono inline-flex items-center gap-1">
                        <CalendarClock className="h-3.5 w-3.5 text-[#707973]" aria-hidden="true" />
                        {formatConciseDate(booking.event.dateTime)}
                      </span>
                    </div>

                    <p className="tabular-mono text-[13px] text-[#404943]">
                      Pass code: {booking.ticketCode} · Booked {formatConciseDate(booking.bookedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex justify-between gap-1 border-t border-[#BFC9C1] pt-3 lg:col-span-2 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
                  <span className="tabular-mono text-sm text-[#404943]">
                    {booking.tickets} {booking.tickets === 1 ? "ticket" : "tickets"} ×{" "}
                    {formatPrice(unitPriceAtBooking)}
                  </span>
                  <span className="tabular-mono text-lg font-semibold text-[#191C1A]">
                    {formatPrice(booking.totalPrice)}
                  </span>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center lg:col-span-4 lg:justify-end">
                  {!isCancelled && (
                    <button
                      type="button"
                      onClick={() => setSelectedPass(booking)}
                      className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-[4px] border border-[#00462D] bg-[#EAF3EB] px-3.5 py-2 text-sm font-semibold text-[#003824] transition-colors duration-120 ease-out hover:bg-[#00462D] hover:text-white sm:w-auto"
                    >
                      <QrCode className="h-4 w-4" aria-hidden="true" />
                      View QR pass
                    </button>
                  )}

                  {canCancel ? (
                    <button
                      type="button"
                      disabled={cancellingId === booking.id}
                      onClick={() => setPendingCancel(booking)}
                      className="inline-flex min-h-10 w-full items-center justify-center rounded-[4px] border border-[#BFC9C1] bg-white px-4 py-2 text-sm font-semibold text-[#BA1A1A] transition-colors duration-120 ease-out hover:bg-[#FFDAD6] hover:text-[#93000A] disabled:opacity-60 sm:w-auto"
                    >
                      Cancel booking
                    </button>
                  ) : (
                    <span className="text-center text-[13px] text-[#404943] sm:text-left">
                      {isCancelled
                        ? "Tickets returned"
                        : booking.isUsed
                          ? "Entry completed"
                          : "Event already started"}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}

      {selectedPass && (
        <QRPassModal
          booking={selectedPass}
          holderName={user?.name ?? selectedPass.userName ?? "Guest"}
          onClose={() => setSelectedPass(null)}
        />
      )}

      {pendingCancel && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191C1A]/45 p-4"
        >
          <div className="surface-enter w-full max-w-md overflow-hidden rounded-[6px] border border-[#BFC9C1] bg-white shadow-xl">
            <header className="flex items-center justify-between border-b border-[#BFC9C1] bg-[#F2F4F0] px-6 py-4">
              <h2 id="cancel-dialog-title" className="text-base font-semibold text-[#191C1A]">
                Cancel booking?
              </h2>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setPendingCancel(null)}
                className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#BFC9C1] bg-white text-[#191C1A] hover:bg-[#ECEFEA]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            <div className="p-6">
              <p className="text-sm leading-[21px] text-[#404943]">
                Cancel BKG-{pendingCancel.id} ({pendingCancel.tickets}{" "}
                {pendingCancel.tickets === 1 ? "ticket" : "tickets"} for {pendingCancel.event.name}
                )? Reserved tickets will be returned to seats available immediately.
              </p>
            </div>

            <footer className="flex items-center justify-end gap-4 border-t border-[#BFC9C1] bg-[#F2F4F0] px-6 py-4">
              <button
                type="button"
                onClick={() => setPendingCancel(null)}
                className="min-h-10 rounded-[4px] border border-[#BFC9C1] bg-white px-4 py-2 text-sm font-semibold text-[#191C1A] hover:bg-[#ECEFEA]"
              >
                Keep booking
              </button>
              <button
                type="button"
                disabled={cancellingId === pendingCancel.id}
                onClick={handleConfirmCancel}
                className="min-h-10 rounded-[4px] bg-[#BA1A1A] px-4 py-2 text-sm font-semibold text-white transition-opacity duration-120 hover:opacity-90 disabled:opacity-60"
              >
                {cancellingId === pendingCancel.id ? "Cancelling..." : "Confirm cancellation"}
              </button>
            </footer>
          </div>
        </div>
      )}
    </main>
  );
}
