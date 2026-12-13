import { X } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { EventItem } from "../types/api";

interface AddSeatsModalProps {
  event: EventItem;
  onClose: () => void;
  onSubmit: (eventId: number, seats: number) => Promise<void>;
}

export default function AddSeatsModal({ event, onClose, onSubmit }: AddSeatsModalProps) {
  const [seats, setSeats] = useState("25");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(event.id, Number(seats));
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add seats.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Add seats"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#191C1A]/40 p-4"
    >
      <div className="surface-enter max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-[6px] border border-[#BFC9C1] bg-white p-5 shadow-[0_16px_40px_rgba(25,28,26,0.12)] sm:p-6">
        <div className="mb-3 flex items-center justify-between border-b border-[#ECEFEA] pb-3">
          <h2 className="text-lg font-semibold text-[#191C1A]">Add seats</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-[4px] p-1.5 text-[#707973] transition duration-120 ease-out hover:bg-[#ECEFEA] hover:text-[#191C1A]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mb-4 text-sm text-[#404943]">
          Adding capacity to <strong className="text-[#191C1A]">{event.name}</strong> (currently{" "}
          <span className="tabular-mono font-medium">{event.seatsAvailable}</span> seats available).
        </p>

        {error && (
          <div className="mb-3 rounded-[4px] border border-[#BA1A1A]/30 bg-[#FFDAD6] px-3 py-2 text-sm text-[#93000A]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="add-seats-input"
              className="mb-1 block text-xs font-semibold text-[#404943]"
            >
              Seats to add
            </label>
            <input
              id="add-seats-input"
              aria-label="Seats to add"
              type="number"
              min="1"
              step="1"
              required
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              className="tabular-mono w-full rounded-[4px] border border-[#BFC9C1] bg-white px-3 py-2 text-sm text-[#191C1A] focus:border-[#00462D] focus:outline-none focus:ring-2 focus:ring-[#00462D]/15"
            />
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
              {submitting ? "Adding..." : "Confirm seats"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
