import { Ticket, X } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import type { BookingItem } from "../types/api";
import { formatConciseDate } from "../utils/format";

interface QRPassModalProps {
  booking: BookingItem;
  holderName: string;
  onClose: () => void;
}

export default function QRPassModal({ booking, holderName, onClose }: QRPassModalProps) {
  const isCancelled = booking.status === "cancelled";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pass-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#191C1A]/45 p-4"
    >
      <div className="surface-enter max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[6px] border border-[#BFC9C1] bg-white shadow-xl">
        <header className="flex items-center justify-between border-b border-[#BFC9C1] bg-[#00462D] px-6 py-4 text-white">
          <div className="flex items-center gap-2">
            <Ticket className="h-5 w-5" aria-hidden="true" />
            <h2 id="pass-dialog-title" className="text-base font-semibold text-white">
              Stagepass Entry Ticket
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close ticket pass"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-[4px] bg-[#1F5E43] text-white transition-opacity duration-120 hover:opacity-90"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <div className="flex flex-col gap-4 p-6">
          <div className="flex items-center justify-between gap-2">
            <span className="tabular-mono text-[13px] font-medium text-[#00462D]">
              BKG-{booking.id} · {booking.event.eventCode}
            </span>
            <span className="tabular-mono rounded-[4px] bg-[#EAF3EB] px-2.5 py-0.5 text-xs font-semibold text-[#003824]">
              {booking.tickets} Admit
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <h3 className="text-[22px] font-semibold leading-7 tracking-[-0.25px] text-[#191C1A]">
              {booking.event.name}
            </h3>
            <p className="text-sm text-[#404943]">
              {booking.event.venue} · {formatConciseDate(booking.event.dateTime)}
            </p>
          </div>

          <div className="flex flex-col items-center justify-center gap-3 rounded-[4px] border border-[#BFC9C1] bg-[#F2F4F0] p-6 text-center">
            <div className="rounded-[4px] border border-[#BFC9C1] bg-white p-3">
              <QRCodeSVG
                value={booking.ticketCode}
                size={172}
                bgColor="#FFFFFF"
                fgColor={booking.isUsed || isCancelled ? "#707973" : "#00462D"}
                level="M"
              />
            </div>

            <div className="flex flex-col items-center gap-1">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#404943]">
                Unique pass code
              </span>
              <span className="tabular-mono text-2xl font-semibold tracking-[0.14em] text-[#191C1A]">
                {booking.ticketCode}
              </span>
            </div>

            {isCancelled ? (
              <span className="rounded-[4px] bg-[#FFDAD6] px-2.5 py-1 text-xs font-semibold text-[#93000A]">
                Cancelled · Pass void
              </span>
            ) : booking.isUsed ? (
              <span className="rounded-[4px] bg-[#FFEDE3] px-2.5 py-1 text-xs font-semibold text-[#6E3900]">
                Used for entry
                {booking.checkedInAt ? ` · ${formatConciseDate(booking.checkedInAt)}` : ""}
              </span>
            ) : (
              <span className="rounded-[4px] bg-[#EAF3EB] px-2.5 py-1 text-xs font-semibold text-[#003824]">
                Valid · Single-use entry
              </span>
            )}

            <p className="text-xs font-semibold text-[#191C1A]">Holder: {holderName}</p>
            <p className="text-xs text-[#404943]">
              Present this QR code at venue check-in. Once scanned, it cannot be reused.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
