import { X } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { EventItem, EventPayload } from "../types/api";

interface EventFormModalProps {
  event?: EventItem | null;
  onClose: () => void;
  onSubmit: (payload: EventPayload) => Promise<void>;
}

function toLocalDateTimeInput(iso?: string): string {
  if (!iso) {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    tomorrow.setMinutes(tomorrow.getMinutes() - tomorrow.getTimezoneOffset());
    return tomorrow.toISOString().slice(0, 16);
  }
  const d = new Date(iso);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

export default function EventFormModal({ event, onClose, onSubmit }: EventFormModalProps) {
  const [eventCode, setEventCode] = useState(event?.eventCode ?? "");
  const [name, setName] = useState(event?.name ?? "");
  const [venue, setVenue] = useState(event?.venue ?? "");
  const [category, setCategory] = useState(event?.category ?? "concert");
  const [dateTimeLocal, setDateTimeLocal] = useState(toLocalDateTimeInput(event?.dateTime));
  const [ticketPrice, setTicketPrice] = useState(
    event ? String(event.ticketPrice) : "50.00"
  );
  const [seatsAvailable, setSeatsAvailable] = useState(
    event ? String(event.seatsAvailable) : "100"
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const isoDateTime = new Date(dateTimeLocal).toISOString();
      await onSubmit({
        eventCode: eventCode.trim(),
        name: name.trim(),
        venue: venue.trim(),
        category: category.trim(),
        dateTime: isoDateTime,
        ticketPrice: Number(ticketPrice),
        seatsAvailable: Number(seatsAvailable),
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save event.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={event ? "Edit Event" : "Create New Event"}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {event ? "Edit Event" : "Create New Event"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="evt-code" className="mb-1 block text-xs font-medium text-slate-700">
                Event Code
              </label>
              <input
                id="evt-code"
                required
                value={eventCode}
                onChange={(e) => setEventCode(e.target.value)}
                placeholder="EVT-2027"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="evt-category" className="mb-1 block text-xs font-medium text-slate-700">
                Category
              </label>
              <select
                id="evt-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputClass}
              >
                <option value="concert">Concert</option>
                <option value="conference">Conference</option>
                <option value="sports">Sports</option>
                <option value="theatre">Theatre</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="evt-name" className="mb-1 block text-xs font-medium text-slate-700">
              Event Name
            </label>
            <input
              id="evt-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Summer Music Festival"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="evt-venue" className="mb-1 block text-xs font-medium text-slate-700">
              Venue
            </label>
            <input
              id="evt-venue"
              required
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="City Arena"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label htmlFor="evt-price" className="mb-1 block text-xs font-medium text-slate-700">
                Ticket Price ($)
              </label>
              <input
                id="evt-price"
                type="number"
                min="0"
                step="0.01"
                required
                value={ticketPrice}
                onChange={(e) => setTicketPrice(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-1">
              <label htmlFor="evt-seats" className="mb-1 block text-xs font-medium text-slate-700">
                Seats Available
              </label>
              <input
                id="evt-seats"
                type="number"
                min="0"
                step="1"
                required
                value={seatsAvailable}
                onChange={(e) => setSeatsAvailable(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-1">
              <label htmlFor="evt-datetime" className="mb-1 block text-xs font-medium text-slate-700">
                Date & Time
              </label>
              <input
                id="evt-datetime"
                type="datetime-local"
                required
                value={dateTimeLocal}
                onChange={(e) => setDateTimeLocal(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting ? "Saving..." : event ? "Save Changes" : "Create Event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
