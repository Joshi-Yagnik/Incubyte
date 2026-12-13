import { CalendarClock, Edit3, MapPin, Minus, Plus, PlusCircle, Ticket, Trash2 } from "lucide-react";
import { useState } from "react";
import type { EventItem } from "../types/api";
import { getCategoryStyle } from "../utils/eventsMeta";
import { formatConciseDate, formatPrice } from "../utils/format";

interface EventCardProps {
  event: EventItem;
  isAdmin: boolean;
  onBook: (eventId: number, tickets: number) => Promise<void>;
  onEdit: (event: EventItem) => void;
  onDelete: (eventId: number) => Promise<void>;
  onAddSeats: (event: EventItem) => void;
}

export default function EventCard({
  event,
  isAdmin,
  onBook,
  onEdit,
  onDelete,
  onAddSeats,
}: EventCardProps) {
  const [tickets, setTickets] = useState<string>("1");
  const [submitting, setSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const hasStarted = new Date(event.dateTime).getTime() <= Date.now();
  const isSoldOut = event.seatsAvailable <= 0;
  const isLowSeats = !isSoldOut && event.seatsAvailable <= 10;
  const isDisabled = hasStarted || isSoldOut || submitting;

  const categoryStyle = getCategoryStyle(event.category);
  const parsedQty = Number.parseInt(tickets, 10);
  const currentQty = Number.isFinite(parsedQty) && parsedQty >= 1 ? parsedQty : 1;
  const seatPercent = isSoldOut
    ? 0
    : Math.max(8, Math.min(100, Math.round((event.seatsAvailable / Math.max(event.seatsAvailable, 150)) * 100)));

  const handleStep = (delta: number) => {
    const next = Math.min(Math.max(1, event.seatsAvailable), Math.max(1, currentQty + delta));
    setTickets(String(next));
  };

  const handleBookClick = async () => {
    const count = Number(tickets);
    if (!Number.isInteger(count) || count < 1) return;
    setSubmitting(true);
    try {
      await onBook(event.id, count);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    setSubmitting(true);
    try {
      await onDelete(event.id);
    } finally {
      setSubmitting(false);
      setConfirmDelete(false);
    }
  };

  const buttonLabel = isSoldOut ? "Sold out" : hasStarted ? "Event started" : "Book tickets";

  return (
    <article className="group flex min-w-0 flex-col justify-between overflow-hidden rounded-[8px] border border-[#C6D1CA] bg-white shadow-[0_1px_2px_rgba(6,43,30,0.04)] transition duration-150 ease-out hover:border-[#707973] hover:shadow-[0_6px_18px_rgba(6,43,30,0.08)]">
      <div className="min-w-0">
        <div className="relative h-36 w-full overflow-hidden bg-[#062B1E] sm:h-40">
          <img
            src={categoryStyle.image}
            alt={event.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-black/25" />

          <span
            className={`absolute left-3 top-3 inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize backdrop-blur-sm ${categoryStyle.badge}`}
          >
            {event.category}
          </span>
          <span className="tabular-mono absolute right-3 top-3 rounded-[4px] bg-[#191C1A]/75 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
            {event.eventCode}
          </span>
        </div>

        <div className="p-4 pb-0 sm:p-5 sm:pb-0">
          <h3 className="break-words text-lg font-semibold leading-6 tracking-[-0.01em] text-[#191C1A]">
            {event.name}
          </h3>

          <div className="mt-2.5 space-y-1.5 text-[13px] text-[#404943]">
            <p className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#707973]" aria-hidden="true" />
              <span className="break-words">{event.venue}</span>
            </p>
            <p className="flex items-center gap-2">
              <CalendarClock className="h-3.5 w-3.5 shrink-0 text-[#707973]" aria-hidden="true" />
              <span className="tabular-mono text-[13px]">{formatConciseDate(event.dateTime)}</span>
            </p>
          </div>

          <div className="mt-4 flex items-end justify-between gap-3 rounded-[6px] border border-[#DBE5DD] bg-[#F5F8F4] px-3.5 py-2.5">
            <div className="shrink-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.05em] text-[#5B665F]">
                Ticket price
              </p>
              <p className="tabular-mono mt-0.5 text-lg font-bold leading-6 text-[#191C1A]">
                {formatPrice(event.ticketPrice)}
              </p>
            </div>

            <div className="min-w-0 flex-1 text-right">
              <p className="text-[10px] font-semibold uppercase tracking-[0.05em] text-[#5B665F]">
                Seats available
              </p>
              <p
                className={`tabular-mono mt-0.5 text-[12px] font-semibold ${
                  isSoldOut
                    ? "text-[#BA1A1A]"
                    : isLowSeats
                      ? "text-[#904D01]"
                      : "text-[#0D5137]"
                }`}
              >
                {isSoldOut ? "0 seats available" : `${event.seatsAvailable} seats available`}
              </p>
              <div
                role="progressbar"
                aria-label={`Seat availability for ${event.name}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={seatPercent}
                className="ml-auto mt-1.5 h-1.5 w-full max-w-[140px] overflow-hidden rounded-full bg-[#DCE4DE]"
              >
                <div
                  style={{ width: `${seatPercent}%` }}
                  className={`h-full rounded-full transition-all duration-300 ${
                    isSoldOut
                      ? "bg-[#BA1A1A]"
                      : isLowSeats
                        ? "bg-[#D97706]"
                        : "bg-[#0D5137]"
                  }`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-3 p-4 pt-0 sm:p-5 sm:pt-0">
        <div className="flex items-center gap-2 border-t border-[#ECEFEA] pt-4">
          <div className="inline-flex h-10 shrink-0 items-center overflow-hidden rounded-[6px] border border-[#BFC9C1] bg-white">
            <button
              type="button"
              aria-label={`Decrease quantity for ${event.name}`}
              disabled={isDisabled || currentQty <= 1}
              onClick={() => handleStep(-1)}
              className="inline-flex h-full w-8 items-center justify-center text-[#404943] transition hover:bg-[#F2F4F0] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <label htmlFor={`tickets-${event.id}`} className="sr-only">
              Tickets for {event.name}
            </label>
            <input
              id={`tickets-${event.id}`}
              aria-label={`Tickets for ${event.name}`}
              type="number"
              min={1}
              max={Math.max(1, event.seatsAvailable)}
              step={1}
              value={tickets}
              disabled={isDisabled}
              onChange={(e) => setTickets(e.target.value)}
              className="tabular-mono h-full w-11 border-x border-[#ECEFEA] bg-white px-1 text-center text-sm font-semibold text-[#191C1A] [appearance:textfield] focus:outline-none disabled:bg-[#E7E9E4] disabled:text-[#707973] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <button
              type="button"
              aria-label={`Increase quantity for ${event.name}`}
              disabled={isDisabled || currentQty >= event.seatsAvailable}
              onClick={() => handleStep(1)}
              className="inline-flex h-full w-8 items-center justify-center text-[#404943] transition hover:bg-[#F2F4F0] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            disabled={isDisabled}
            onClick={handleBookClick}
            className={`inline-flex min-h-10 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-[6px] px-3 py-2 text-sm font-semibold transition duration-120 ease-out sm:px-4 ${
              isSoldOut || hasStarted
                ? "cursor-not-allowed border border-[#BA1A1A]/25 bg-[#FFDAD6] text-[#93000A]"
                : "bg-[#00462D] text-white shadow-sm hover:bg-[#1F5E43] disabled:cursor-not-allowed disabled:opacity-60"
            }`}
          >
            <Ticket className="h-4 w-4" aria-hidden="true" />
            {buttonLabel}
          </button>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2 border-t border-[#ECEFEA] pt-3">
            <button
              type="button"
              onClick={() => onEdit(event)}
              className="inline-flex items-center gap-1 rounded-[4px] border border-[#BFC9C1] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#404943] transition duration-120 ease-out hover:bg-[#ECEFEA] hover:text-[#191C1A]"
            >
              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => onAddSeats(event)}
              className="inline-flex items-center gap-1 rounded-[4px] border border-[#904D01]/30 bg-[#FFEDE3] px-2.5 py-1.5 text-xs font-semibold text-[#6E3900] transition duration-120 ease-out hover:bg-[#904D01] hover:text-white"
            >
              <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Add seats
            </button>

            {confirmDelete ? (
              <div className="ml-auto flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={submitting}
                  className="rounded-[4px] bg-[#BA1A1A] px-2.5 py-1.5 text-xs font-semibold text-white transition duration-120 ease-out hover:bg-[#93000A]"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-[4px] border border-[#BFC9C1] bg-white px-2 py-1.5 text-xs font-semibold text-[#404943] hover:bg-[#ECEFEA]"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="ml-auto inline-flex items-center gap-1 rounded-[4px] border border-[#BA1A1A]/30 bg-[#FFEDEC] px-2.5 py-1.5 text-xs font-semibold text-[#BA1A1A] transition duration-120 ease-out hover:bg-[#BA1A1A] hover:text-white"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Delete
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
