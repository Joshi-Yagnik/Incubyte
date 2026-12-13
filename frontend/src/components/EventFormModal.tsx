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
  const [ticketPrice, setTicketPrice] = useState(event ? String(event.ticketPrice) : "500.00");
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
    "w-full rounded-[4px] border border-[#BFC9C1] bg-white px-3 py-2 text-sm text-[#191C1A] transition duration-120 ease-out focus:border-[#00462D] focus:outline-none focus:ring-2 focus:ring-[#00462D]/15";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={event ? "Edit event" : "Create new event"}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#191C1A]/40 p-4"
    >
      <div className="surface-enter max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[6px] border border-[#BFC9C1] bg-white p-5 shadow-[0_16px_40px_rgba(25,28,26,0.12)] sm:p-6">
        <div className="mb-4 flex items-center justify-between border-b border-[#ECEFEA] pb-3">
          <h2 className="text-lg font-semibold text-[#191C1A]">
            {event ? "Edit event" : "Create new event"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-[4px] p-1.5 text-[#707973] transition duration-120 ease-out hover:bg-[#ECEFEA] hover:text-[#191C1A]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-[4px] border border-[#BA1A1A]/30 bg-[#FFDAD6] px-3 py-2 text-sm text-[#93000A]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="evt-code" className="mb-1 block text-xs font-semibold text-[#404943]">
                Event code
              </label>
              <input
                id="evt-code"
                required
                value={eventCode}
                onChange={(e) => setEventCode(e.target.value)}
                placeholder="EVT-2027"
                className={`${inputClass} tabular-mono`}
              />
            </div>

            <div>
              <label
                htmlFor="evt-category"
                className="mb-1 block text-xs font-semibold text-[#404943]"
              >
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
            <label htmlFor="evt-name" className="mb-1 block text-xs font-semibold text-[#404943]">
              Event name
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
            <label htmlFor="evt-venue" className="mb-1 block text-xs font-semibold text-[#404943]">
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="evt-price" className="mb-1 block text-xs font-semibold text-[#404943]">
                Ticket price (₹)
              </label>
              <input
                id="evt-price"
                type="number"
                min="0"
                step="0.01"
                required
                value={ticketPrice}
                onChange={(e) => setTicketPrice(e.target.value)}
                className={`${inputClass} tabular-mono`}
              />
            </div>

            <div>
              <label htmlFor="evt-seats" className="mb-1 block text-xs font-semibold text-[#404943]">
                Seats available
              </label>
              <input
                id="evt-seats"
                type="number"
                min="0"
                step="1"
                required
                value={seatsAvailable}
                onChange={(e) => setSeatsAvailable(e.target.value)}
                className={`${inputClass} tabular-mono`}
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="evt-datetime"
                className="mb-1 block text-xs font-semibold text-[#404943]"
              >
                Date & time
              </label>
              <input
                id="evt-datetime"
                type="datetime-local"
                required
                value={dateTimeLocal}
                onChange={(e) => setDateTimeLocal(e.target.value)}
                className={`${inputClass} tabular-mono`}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-[#ECEFEA] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-[4px] border border-[#BFC9C1] bg-white px-4 py-2 text-sm font-semibold text-[#404943] transition duration-120 ease-out hover:bg-[#ECEFEA]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-[4px] bg-[#00462D] px-4 py-2 text-sm font-semibold text-white transition duration-120 ease-out hover:bg-[#1F5E43] disabled:opacity-60"
            >
              {submitting ? "Saving..." : event ? "Save changes" : "Create event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
