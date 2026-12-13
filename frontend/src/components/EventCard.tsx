import { CalendarClock, Edit3, MapPin, PlusCircle, Ticket, Trash2 } from "lucide-react";
import { useState } from "react";
import type { EventItem } from "../types/api";
import { formatConciseDate, formatPrice } from "../utils/format";

interface EventCardProps {
  event: EventItem;
  isAdmin: boolean;
  onBook: (eventId: number, tickets: number) => Promise<void>;
  onEdit: (event: EventItem) => void;
  onDelete: (eventId: number) => Promise<void>;
  onAddSeats: (event: EventItem) => void;
}

const categoryBadgeMap: Record<string, string> = {
  concert: "bg-[#EAF3EB] text-[#003824] border-[#0D5137]/20",
  conference: "bg-[#ECEFEA] text-[#191C1A] border-[#BFC9C1]",
  sports: "bg-[#FFEDE3] text-[#6E3900] border-[#904D01]/25",
  theatre: "bg-[#FFEDEC] text-[#541F21] border-[#632B2C]/20",
};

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

  const badgeStyle =
    categoryBadgeMap[event.category.toLowerCase()] ??
    "bg-[#ECEFEA] text-[#404943] border-[#BFC9C1]";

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
    <article className="flex min-w-0 flex-col justify-between rounded-[6px] border border-[#BFC9C1] bg-white p-4 transition duration-120 ease-out hover:border-[#707973] sm:p-5">
      <div className="min-w-0">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${badgeStyle}`}
          >
            {event.category}
          </span>
          <span className="tabular-mono rounded-[4px] border border-[#DBE5DD] bg-[#F2F4F0] px-2 py-0.5 text-[11px] font-medium text-[#404943]">
            {event.eventCode}
          </span>
        </div>

        <h3 className="break-words text-lg font-semibold leading-6 tracking-[-0.01em] text-[#191C1A]">
          {event.name}
        </h3>

        <div className="mt-3 space-y-1.5 text-[13px] text-[#404943]">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-[#707973]" />
            <span className="break-words">{event.venue}</span>
          </p>
          <p className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 shrink-0 text-[#707973]" />
            <span className="tabular-mono text-[13px]">{formatConciseDate(event.dateTime)}</span>
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-[4px] border border-[#DBE5DD] bg-[#F2F4F0] px-3.5 py-2.5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#404943]">
              Ticket price
            </p>
            <p className="tabular-mono text-base font-semibold text-[#191C1A]">
              {formatPrice(event.ticketPrice)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#404943]">
              Seats available
            </p>
            <p
              className={`tabular-mono text-[13px] font-medium ${
                isSoldOut
                  ? "text-[#BA1A1A]"
                  : isLowSeats
                    ? "text-[#904D01]"
                    : "text-[#0D5137]"
              }`}
            >
              {isSoldOut ? "0 seats available" : `${event.seatsAvailable} seats available`}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-3 border-t border-[#ECEFEA] pt-4">
        <div className="flex items-center gap-2">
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
            className="tabular-mono min-h-10 w-16 rounded-[4px] border border-[#BFC9C1] bg-white px-2 py-2 text-center text-sm font-medium text-[#191C1A] transition duration-120 ease-out focus:border-[#00462D] focus:outline-none disabled:bg-[#E7E9E4] disabled:text-[#707973] sm:w-20"
          />
          <button
            type="button"
            disabled={isDisabled}
            onClick={handleBookClick}
            className={`inline-flex min-h-10 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-[4px] px-3 py-2 text-sm font-semibold transition duration-120 ease-out sm:px-4 ${
              isSoldOut || hasStarted
                ? "cursor-not-allowed border border-[#BA1A1A]/25 bg-[#FFDAD6] text-[#93000A]"
                : "bg-[#00462D] text-white hover:bg-[#1F5E43] disabled:cursor-not-allowed disabled:opacity-60"
            }`}
          >
            <Ticket className="h-4 w-4" />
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
              <Edit3 className="h-3.5 w-3.5" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => onAddSeats(event)}
              className="inline-flex items-center gap-1 rounded-[4px] border border-[#904D01]/30 bg-[#FFEDE3] px-2.5 py-1.5 text-xs font-semibold text-[#6E3900] transition duration-120 ease-out hover:bg-[#904D01] hover:text-white"
            >
              <PlusCircle className="h-3.5 w-3.5" />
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
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
