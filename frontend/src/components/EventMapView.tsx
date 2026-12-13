import {
  CalendarClock,
  Crosshair,
  ExternalLink,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Ticket,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { EventItem } from "../types/api";
import { getCategoryStyle, getVenuePinPosition } from "../utils/eventsMeta";
import { formatConciseDate, formatPrice } from "../utils/format";

interface EventMapViewProps {
  events: EventItem[];
  onBook: (eventId: number, tickets: number) => Promise<void>;
  onRefreshArea: () => void;
}

export default function EventMapView({ events, onBook, onRefreshArea }: EventMapViewProps) {
  const [selectedId, setSelectedId] = useState<number | null>(events[0]?.id ?? null);
  const [showPopup, setShowPopup] = useState(events.length > 0);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [bookingId, setBookingId] = useState<number | null>(null);
  const dragOriginRef = useRef<{ startX: number; startY: number; baseX: number; baseY: number } | null>(
    null
  );

  useEffect(() => {
    if (events.length === 0) {
      setSelectedId(null);
      setShowPopup(false);
      return;
    }
    if (!events.some((ev) => ev.id === selectedId)) {
      setSelectedId(events[0].id);
      setShowPopup(true);
    }
  }, [events, selectedId]);

  const mappedEvents = useMemo(
    () =>
      events.map((event, idx) => ({
        event,
        index: idx,
        pinNumber: idx + 1,
        position: getVenuePinPosition(event, idx),
        style: getCategoryStyle(event.category),
      })),
    [events]
  );

  const selectedEntry = mappedEvents.find((m) => m.event.id === selectedId) ?? mappedEvents[0] ?? null;

  const handleSelectPin = (eventId: number) => {
    setSelectedId(eventId);
    setShowPopup(true);
  };

  const handleResetViewport = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleQuickBook = async (ev: EventItem) => {
    setBookingId(ev.id);
    try {
      await onBook(ev.id, 1);
    } finally {
      setBookingId(null);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left Interactive Event List */}
      <aside
        aria-label="Events in this area"
        className="flex flex-col overflow-hidden rounded-[8px] border border-[#C6D1CA] bg-white shadow-[0_1px_2px_rgba(6,43,30,0.03)] lg:col-span-5 lg:h-[600px] xl:col-span-4"
      >
        <div className="flex items-center justify-between border-b border-[#ECEFEA] px-4 py-3">
          <h2 className="text-sm font-semibold text-[#191C1A]">
            Events in this Area ({events.length})
          </h2>
          <span className="tabular-mono rounded-full bg-[#F2F4F0] px-2 py-0.5 text-[11px] font-medium text-[#404943]">
            1 ticket quick-book
          </span>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
          {mappedEvents.map(({ event, pinNumber, style }) => {
            const isSelected = event.id === selectedId;
            const hasStarted = new Date(event.dateTime).getTime() <= Date.now();
            const isSoldOut = event.seatsAvailable <= 0;
            const isDisabled = hasStarted || isSoldOut || bookingId === event.id;
            const bookText = isSoldOut ? "Sold out" : hasStarted ? "Event started" : "Book tickets";

            return (
              <div
                key={event.id}
                onClick={() => handleSelectPin(event.id)}
                className={`cursor-pointer rounded-[6px] border p-3.5 transition duration-120 ease-out ${
                  isSelected
                    ? "border-[#0D5137] bg-[#EAF3EB]/50 ring-1 ring-[#0D5137]"
                    : "border-[#DCE4DE] bg-white hover:border-[#707973]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${style.badge}`}
                  >
                    {event.category} · {event.eventCode}
                  </span>
                  <span className="tabular-mono text-[11px] font-semibold text-[#707973]">
                    Pin {pinNumber}
                  </span>
                </div>

                <h3 className="mt-2 break-words text-sm font-semibold text-[#191C1A]">
                  {event.name}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#404943]">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#707973]" aria-hidden="true" />
                  <span className="truncate">{event.venue}</span>
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#404943]">
                  <CalendarClock className="h-3.5 w-3.5 shrink-0 text-[#707973]" aria-hidden="true" />
                  <span className="tabular-mono">{formatConciseDate(event.dateTime)}</span>
                </p>

                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <span className="tabular-mono text-sm font-bold text-[#191C1A]">
                    {formatPrice(event.ticketPrice)}
                  </span>
                  <span
                    className={`tabular-mono text-xs font-medium ${
                      isSoldOut ? "text-[#BA1A1A]" : "text-[#0D5137]"
                    }`}
                  >
                    {isSoldOut ? "0 seats available" : `${event.seatsAvailable} seats available`}
                  </span>
                </div>

                <div
                  className="mt-3 flex flex-wrap items-center gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    disabled={isDisabled}
                    onClick={() => void handleQuickBook(event)}
                    className={`inline-flex min-h-8 flex-1 items-center justify-center gap-1.5 rounded-[4px] px-3 py-1.5 text-xs font-semibold transition ${
                      isSoldOut || hasStarted
                        ? "cursor-not-allowed bg-[#FFDAD6] text-[#93000A]"
                        : "bg-[#00462D] text-white hover:bg-[#1F5E43] disabled:opacity-60"
                    }`}
                  >
                    <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
                    {bookText}
                  </button>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectPin(event.id)}
                    className={`inline-flex min-h-8 items-center justify-center gap-1 rounded-[4px] border px-2.5 py-1.5 text-xs font-semibold transition ${
                      isSelected
                        ? "border-[#00462D] bg-white text-[#00462D]"
                        : "border-[#C6D1CA] bg-[#F8FAF6] text-[#404943] hover:bg-[#ECEFEA]"
                    }`}
                  >
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    Show on Map
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </aside>

      {/* Right Interactive Vector City Map */}
      <section
        aria-label="Interactive venue map"
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button, a")) return;
          dragOriginRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            baseX: pan.x,
            baseY: pan.y,
          };
        }}
        onPointerMove={(e) => {
          const origin = dragOriginRef.current;
          if (!origin) return;
          setPan({
            x: Math.max(-160, Math.min(160, origin.baseX + (e.clientX - origin.startX))),
            y: Math.max(-120, Math.min(120, origin.baseY + (e.clientY - origin.startY))),
          });
        }}
        onPointerUp={() => {
          dragOriginRef.current = null;
        }}
        onPointerLeave={() => {
          dragOriginRef.current = null;
        }}
        className="relative h-[460px] cursor-grab overflow-hidden rounded-[8px] border border-[#C6D1CA] bg-[#EFECE3] shadow-[0_1px_2px_rgba(6,43,30,0.04)] active:cursor-grabbing lg:col-span-7 lg:h-[600px] xl:col-span-8"
      >
        {/* Pan/Zoom Vector Map Surface */}
        <div
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          }}
          className="relative h-full w-full origin-center transition-transform duration-150 ease-out"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 680"
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full select-none"
          >
            {/* Base Urban Land */}
            <rect width="1000" height="680" fill="#F3EFE6" />

            {/* Urban Parks & Green Belts */}
            <path d="M40 40 L250 40 L280 180 L190 250 L40 210 Z" fill="#DCECD7" />
            <path d="M510 190 L690 175 L710 315 L525 320 Z" fill="#DDF0DA" />
            <path d="M770 30 L960 30 L960 220 L800 205 Z" fill="#DDF0DA" />
            <ellipse cx="220" cy="540" rx="135" ry="75" fill="#DCECD7" />

            {/* Winding River Channel */}
            <path
              d="M-30 610 C180 560, 320 620, 480 520 C620 430, 670 310, 770 210 C850 130, 920 80, 1040 40 L1040 120 C935 160, 880 210, 815 275 C725 370, 675 495, 520 580 C340 675, 185 635, -30 670 Z"
              fill="#CBE4FA"
              stroke="#B4D6F5"
              strokeWidth="4"
            />

            {/* Secondary Street Grid */}
            <g stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" opacity="0.9">
              <line x1="0" y1="120" x2="1000" y2="120" />
              <line x1="0" y1="240" x2="1000" y2="240" />
              <line x1="0" y1="360" x2="1000" y2="360" />
              <line x1="0" y1="480" x2="1000" y2="480" />
              <line x1="140" y1="0" x2="140" y2="680" />
              <line x1="300" y1="0" x2="300" y2="680" />
              <line x1="460" y1="0" x2="460" y2="680" />
              <line x1="620" y1="0" x2="620" y2="680" />
              <line x1="780" y1="0" x2="780" y2="680" />
            </g>

            {/* Major Arterial Highways & Bridges */}
            <g fill="none" strokeLinecap="round">
              <path
                d="M-20 190 Q340 160 660 280 T1020 350"
                stroke="#FDE68A"
                strokeWidth="11"
              />
              <path
                d="M360 -20 Q395 270 330 430 T240 700"
                stroke="#FDE68A"
                strokeWidth="10"
              />
              <path
                d="M-20 420 Q410 385 710 470 T1020 510"
                stroke="#FFFFFF"
                strokeWidth="9"
              />
            </g>

            {/* District Watermarks */}
            <g
              fill="#8B8D86"
              fontSize="12"
              fontWeight="600"
              letterSpacing="1.8"
              opacity="0.72"
            >
              <text x="155" y="105">CULTURAL QUARTER</text>
              <text x="530" y="160">CIVIC CENTER</text>
              <text x="720" y="340">TECH CORRIDOR</text>
              <text x="150" y="545">STADIUM PARK</text>
              <text x="535" y="500">RIVERSIDE</text>
            </g>
          </svg>

          {/* Interactive Numbered Venue Pins */}
          {mappedEvents.map(({ event, pinNumber, position, style }) => {
            const isSelected = event.id === selectedId;
            return (
              <button
                key={event.id}
                type="button"
                aria-label={`${event.name} — Pin ${pinNumber}`}
                aria-pressed={isSelected}
                onClick={() => handleSelectPin(event.id)}
                style={{ left: `${position.x}%`, top: `${position.y}%` }}
                className={`group/pin absolute -translate-x-1/2 -translate-y-1/2 transition-transform duration-150 focus:outline-none ${
                  isSelected ? "z-10 scale-105" : "z-[5] hover:z-10 hover:scale-105"
                }`}
              >
                <span className="flex flex-col items-center gap-1">
                  <span
                    className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-left shadow-md transition ${
                      isSelected
                        ? "border-[#00462D] bg-[#00462D] text-white ring-4 ring-[#00462D]/25"
                        : "border-[#BFC9C1] bg-white/95 text-[#191C1A] hover:border-[#00462D]"
                    }`}
                  >
                    <span
                      style={!isSelected ? { backgroundColor: style.pinBg } : undefined}
                      className={`tabular-mono inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                        isSelected ? "bg-white text-[#00462D]" : "text-white"
                      }`}
                    >
                      {pinNumber}
                    </span>
                    <span className="max-w-[130px] truncate text-[11px] font-semibold">
                      {event.name}
                    </span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Top-Center Map Search Pill */}
        <div className="pointer-events-none absolute inset-x-0 top-3 z-20 flex justify-center px-3">
          <button
            type="button"
            onClick={() => {
              handleResetViewport();
              onRefreshArea();
            }}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-[#C6D1CA] bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-[#191C1A] shadow-sm backdrop-blur-sm transition hover:bg-white"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#00462D]" aria-hidden="true" />
            Search this area
          </button>
        </div>

        {/* Right Zoom Controls */}
        <div className="absolute right-3 top-3 z-20 flex flex-col overflow-hidden rounded-[6px] border border-[#C6D1CA] bg-white/95 shadow-sm backdrop-blur-sm">
          <button
            type="button"
            aria-label="Zoom in map"
            onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
            className="flex h-8 w-8 items-center justify-center border-b border-[#ECEFEA] text-[#191C1A] hover:bg-[#F2F4F0]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Zoom out map"
            onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
            className="flex h-8 w-8 items-center justify-center border-b border-[#ECEFEA] text-[#191C1A] hover:bg-[#F2F4F0]"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Recenter map"
            onClick={handleResetViewport}
            className="flex h-8 w-8 items-center justify-center text-[#191C1A] hover:bg-[#F2F4F0]"
          >
            <Crosshair className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Floating Selected Venue Popover Card */}
        {showPopup && selectedEntry && (
          <section
            aria-label="Selected venue details"
            className="surface-enter absolute bottom-3 left-3 right-3 z-20 rounded-[8px] border border-[#C6D1CA] bg-white p-4 shadow-[0_12px_30px_rgba(6,43,30,0.18)] sm:bottom-auto sm:left-4 sm:right-auto sm:top-14 sm:w-80"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="tabular-mono text-[11px] font-semibold uppercase tracking-[0.04em] text-[#0D5137]">
                  Pin {selectedEntry.pinNumber} · {selectedEntry.event.category} ·{" "}
                  {selectedEntry.event.eventCode}
                </span>
                <h3 className="mt-0.5 break-words text-base font-bold text-[#191C1A]">
                  {selectedEntry.event.name}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close venue details"
                onClick={() => setShowPopup(false)}
                className="rounded-[4px] p-1 text-[#707973] hover:bg-[#ECEFEA] hover:text-[#191C1A]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-2 space-y-1 text-xs text-[#404943]">
              <p className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#707973]" aria-hidden="true" />
                <span>{selectedEntry.event.venue}</span>
              </p>
              <p className="flex items-center gap-1.5">
                <CalendarClock className="h-3.5 w-3.5 shrink-0 text-[#707973]" aria-hidden="true" />
                <span className="tabular-mono">
                  {formatConciseDate(selectedEntry.event.dateTime)}
                </span>
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-[#ECEFEA] pt-2.5 text-xs">
              <span className="tabular-mono text-sm font-bold text-[#191C1A]">
                {formatPrice(selectedEntry.event.ticketPrice)}
              </span>
              <span
                className={`tabular-mono font-semibold ${
                  selectedEntry.event.seatsAvailable <= 0 ? "text-[#BA1A1A]" : "text-[#0D5137]"
                }`}
              >
                {selectedEntry.event.seatsAvailable <= 0
                  ? "0 seats available"
                  : `${selectedEntry.event.seatsAvailable} seats available`}
              </span>
            </div>

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                disabled={
                  selectedEntry.event.seatsAvailable <= 0 ||
                  new Date(selectedEntry.event.dateTime).getTime() <= Date.now() ||
                  bookingId === selectedEntry.event.id
                }
                onClick={() => void handleQuickBook(selectedEntry.event)}
                className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-[4px] bg-[#00462D] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1F5E43] disabled:cursor-not-allowed disabled:opacity-55"
              >
                <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
                {selectedEntry.event.seatsAvailable <= 0 ? "Sold out" : "Book tickets"}
              </button>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedEntry.event.venue)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center justify-center gap-1 rounded-[4px] border border-[#C6D1CA] bg-[#F8FAF6] px-2.5 py-1.5 text-xs font-semibold text-[#191C1A] transition hover:bg-[#ECEFEA]"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[#00462D]" aria-hidden="true" />
                Get Directions
              </a>
            </div>
          </section>
        )}
      </section>
    </div>
  );
}
