import { CalendarClock, Edit3, MapPin, PlusCircle, Ticket, Trash2 } from "lucide-react";
import { useState } from "react";
import type { EventItem } from "../types/api";

interface EventCardProps {
  event: EventItem;
  isAdmin: boolean;
  onBook: (eventId: number, tickets: number) => Promise<void>;
  onEdit: (event: EventItem) => void;
  onDelete: (eventId: number) => Promise<void>;
  onAddSeats: (event: EventItem) => void;
}

const categoryBadgeMap: Record<string, string> = {
  concert: "bg-purple-100 text-purple-800",
  conference: "bg-sky-100 text-sky-800",
  sports: "bg-emerald-100 text-emerald-800",
  theatre: "bg-amber-100 text-amber-800",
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
  const isDisabled = hasStarted || isSoldOut || submitting;

  const badgeStyle =
    categoryBadgeMap[event.category.toLowerCase()] ?? "bg-slate-100 text-slate-800";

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

  const buttonLabel = isSoldOut ? "Sold Out" : hasStarted ? "Started" : "Book";

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${badgeStyle}`}
          >
            {event.category}
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-600">
            {event.eventCode}
          </span>
        </div>

        <h3 className="text-lg font-bold text-slate-900">{event.name}</h3>

        <div className="mt-3 space-y-1.5 text-sm text-slate-600">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{event.venue}</span>
          </p>
          <p className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{new Date(event.dateTime).toLocaleString()}</span>
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
          <div>
            <p className="text-xs text-slate-500">Ticket Price</p>
            <p className="text-base font-bold text-slate-900">
              ${Number(event.ticketPrice).toFixed(2)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500">Availability</p>
            <p
              className={`text-sm font-semibold ${
                isSoldOut
                  ? "text-rose-600"
                  : event.seatsAvailable <= 10
                    ? "text-amber-600"
                    : "text-emerald-700"
              }`}
            >
              {isSoldOut ? "0 seats left" : `${event.seatsAvailable} seats left`}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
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
            className="w-20 rounded-lg border border-slate-300 px-2.5 py-2 text-center text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none disabled:bg-slate-100 disabled:text-slate-400"
          />
          <button
            type="button"
            disabled={isDisabled}
            onClick={handleBookClick}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
          >
            <Ticket className="h-4 w-4" />
            {buttonLabel}
          </button>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => onEdit(event)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => onAddSeats(event)}
              className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Add Seats
            </button>

            {confirmDelete ? (
              <div className="ml-auto flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={submitting}
                  className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="ml-auto inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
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
