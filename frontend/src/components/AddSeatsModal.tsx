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
      aria-label="Add Seats"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Add Seats</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mb-4 text-sm text-slate-600">
          Adding capacity to <strong className="text-slate-900">{event.name}</strong> (currently{" "}
          {event.seatsAvailable} seats available).
        </p>

        {error && (
          <div className="mb-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="add-seats-input" className="mb-1 block text-xs font-medium text-slate-700">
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
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="flex justify-end gap-2">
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
              {submitting ? "Adding..." : "Confirm Seats"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
