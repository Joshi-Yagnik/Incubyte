import type { EventItem } from "../types/api";

export interface CategoryStyle {
  image: string;
  badge: string;
  pinBg: string;
  pinRing: string;
  label: string;
}

const DEFAULT_STYLE: CategoryStyle = {
  image: "/images/concert.jpg",
  badge: "bg-white/95 text-[#191C1A] border-[#BFC9C1]",
  pinBg: "#0D5137",
  pinRing: "ring-[#0D5137]/25",
  label: "Event",
};

export const CATEGORY_STYLES: Record<string, CategoryStyle> = {
  concert: {
    image: "/images/concert.jpg",
    badge: "bg-[#EAF3EB]/95 text-[#003824] border-[#0D5137]/25",
    pinBg: "#0D5137",
    pinRing: "ring-[#0D5137]/25",
    label: "Concert",
  },
  theatre: {
    image: "/images/theatre.jpg",
    badge: "bg-[#FFEDEC]/95 text-[#632B2C] border-[#632B2C]/25",
    pinBg: "#BE123C",
    pinRing: "ring-[#BE123C]/25",
    label: "Theatre",
  },
  conference: {
    image: "/images/conference.jpg",
    badge: "bg-[#EEF2FF]/95 text-[#312E81] border-[#4338CA]/25",
    pinBg: "#4338CA",
    pinRing: "ring-[#4338CA]/25",
    label: "Conference",
  },
  sports: {
    image: "/images/sports.jpg",
    badge: "bg-[#FFEDE3]/95 text-[#6E3900] border-[#904D01]/25",
    pinBg: "#D97706",
    pinRing: "ring-[#D97706]/25",
    label: "Sports",
  },
};

export function getCategoryStyle(category: string): CategoryStyle {
  return CATEGORY_STYLES[category.toLowerCase()] ?? DEFAULT_STYLE;
}

export interface PinPosition {
  x: number;
  y: number;
}

const KNOWN_VENUE_SPOTS: Array<{ match: RegExp; pos: PinPosition }> = [
  { match: /royal\s*albert|opera|symphony/i, pos: { x: 26, y: 66 } },
  { match: /geary|conservatory|herbst/i, pos: { x: 52, y: 31 } },
  { match: /metro|convention|yerba/i, pos: { x: 67, y: 48 } },
  { match: /national|stadium|arena/i, pos: { x: 24, y: 80 } },
  { match: /blue\s*note|jazz|club/i, pos: { x: 55, y: 78 } },
];

const FALLBACK_SPOTS: PinPosition[] = [
  { x: 36, y: 42 },
  { x: 76, y: 28 },
  { x: 42, y: 60 },
  { x: 64, y: 72 },
  { x: 20, y: 34 },
  { x: 80, y: 64 },
];

export function getVenuePinPosition(event: EventItem, index: number): PinPosition {
  const known = KNOWN_VENUE_SPOTS.find((entry) => entry.match.test(event.venue));
  if (known) {
    return known.pos;
  }

  let hash = 0;
  for (let i = 0; i < event.venue.length; i += 1) {
    hash = (hash * 31 + event.venue.charCodeAt(i)) % 997;
  }
  const base = FALLBACK_SPOTS[(hash + index) % FALLBACK_SPOTS.length];
  const jitterX = ((index * 7) % 9) - 4;
  const jitterY = ((index * 5) % 9) - 4;
  return {
    x: Math.min(86, Math.max(14, base.x + jitterX)),
    y: Math.min(84, Math.max(18, base.y + jitterY)),
  };
}

export interface DashboardMetrics {
  activeCount: number;
  totalSeats: number;
  uniqueVenues: number;
  categoryCounts: Record<string, number>;
}

export function computeDashboardMetrics(events: EventItem[]): DashboardMetrics {
  const venues = new Set<string>();
  const categoryCounts: Record<string, number> = {
    "": events.length,
    concert: 0,
    conference: 0,
    sports: 0,
    theatre: 0,
  };

  let totalSeats = 0;
  for (const ev of events) {
    totalSeats += Math.max(0, ev.seatsAvailable);
    venues.add(ev.venue.trim().toLowerCase());
    const key = ev.category.toLowerCase();
    categoryCounts[key] = (categoryCounts[key] ?? 0) + 1;
  }

  return {
    activeCount: events.length,
    totalSeats,
    uniqueVenues: venues.size,
    categoryCounts,
  };
}
