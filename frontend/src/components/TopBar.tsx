import { ChevronRight, Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const ROUTE_LABELS: Record<string, string> = {
  "/": "Upcoming Events",
  "/map": "Event Map",
  "/bookings": "My Bookings",
  "/scan": "Camera Scanner",
};

export default function TopBar() {
  const { user, isAdmin } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [quickQuery, setQuickQuery] = useState("");

  if (!user) return null;

  const sectionRoot = isAdmin ? "Admin Console" : "Portal";
  const currentPage = ROUTE_LABELS[pathname] ?? "Events";

  const handleQuickSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = quickQuery.trim();
    const targetPath = pathname === "/map" ? "/map" : "/";
    navigate(trimmed ? `${targetPath}?q=${encodeURIComponent(trimmed)}` : targetPath);
  };

  return (
    <div className="hidden h-14 shrink-0 items-center justify-between gap-4 border-b border-[#DCE4DE] bg-white px-6 lg:flex">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
        <Link
          to="/"
          className="font-medium text-[#707973] transition-colors duration-120 hover:text-[#00462D]"
        >
          {sectionRoot}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-[#BFC9C1]" aria-hidden="true" />
        <span className="font-semibold text-[#191C1A]">{currentPage}</span>
      </nav>

      <div className="flex items-center gap-3">
        <form onSubmit={handleQuickSearch} className="relative w-64 xl:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#707973]"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Quick search events and venues"
            value={quickQuery}
            onChange={(e) => setQuickQuery(e.target.value)}
            placeholder="Search events, venues..."
            className="h-9 w-full rounded-[6px] border border-[#DCE4DE] bg-[#F8FAF6] pl-8 pr-3 text-xs text-[#191C1A] placeholder:text-[#707973] transition focus:border-[#00462D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00462D]/15"
          />
        </form>

        <div className="flex items-center gap-2 rounded-full border border-[#DCE4DE] bg-[#F8FAF6] py-1 pl-1 pr-3">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#00462D] text-[11px] font-semibold text-white">
            {getInitials(user.name)}
          </span>
          <span className="max-w-[120px] truncate text-xs font-semibold text-[#191C1A]">
            {user.name}
          </span>
        </div>
      </div>
    </div>
  );
}
