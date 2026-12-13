import { Camera, LogOut, Menu, ShieldCheck, Ticket, X } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return null;

  const desktopTabClass = (path: string) =>
    `h-16 inline-flex items-center gap-1.5 border-b-2 text-sm font-semibold transition-colors duration-120 ease-out ${
      pathname === path
        ? "border-[#00462D] text-[#00462D]"
        : "border-transparent text-[#404943] hover:text-[#191C1A]"
    }`;

  const mobileLinkClass = (path: string) =>
    `flex min-h-11 items-center gap-2 rounded-[4px] px-3 py-2 text-sm font-semibold transition-colors duration-120 ease-out ${
      pathname === path
        ? "bg-[#00462D] text-white"
        : "text-[#191C1A] hover:bg-[#ECEFEA]"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-[#BFC9C1] bg-white">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6 sm:gap-8">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 text-[#191C1A] transition-colors duration-120 ease-out hover:text-[#00462D]"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] bg-[#00462D] text-white">
              <Ticket className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-[18px] font-semibold leading-6 tracking-[-0.1px]">
              Stagepass
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
            <Link
              to="/"
              aria-current={pathname === "/" ? "page" : undefined}
              className={desktopTabClass("/")}
            >
              Upcoming events
            </Link>

            {isAdmin ? (
              <Link
                to="/scan"
                aria-current={pathname === "/scan" ? "page" : undefined}
                className={desktopTabClass("/scan")}
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                Camera scanner
              </Link>
            ) : (
              <Link
                to="/bookings"
                aria-current={pathname === "/bookings" ? "page" : undefined}
                className={desktopTabClass("/bookings")}
              >
                My bookings
              </Link>
            )}
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <div className="flex items-center gap-2 rounded-[4px] border border-[#BFC9C1] bg-[#F2F4F0] px-3 py-1">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#00462D] text-xs font-semibold text-white">
              {getInitials(user.name)}
            </span>
            <span className="text-xs font-semibold text-[#191C1A]">{user.name}</span>
            {isAdmin && (
              <span className="tabular-mono inline-flex items-center gap-1 rounded-[4px] bg-[#EAF3EB] px-1.5 py-0.5 text-[11px] font-medium uppercase text-[#003824]">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                admin
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#BFC9C1] bg-white px-3 py-1.5 text-xs font-semibold text-[#404943] transition-colors duration-120 ease-out hover:bg-[#ECEFEA] hover:text-[#191C1A]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign out
          </button>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#00462D] text-xs font-semibold text-white">
            {getInitials(user.name)}
          </span>
          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[4px] border border-[#BFC9C1] bg-white text-[#191C1A] hover:bg-[#ECEFEA]"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#BFC9C1] bg-white px-4 py-4 md:hidden">
          <div className="mb-3 flex items-center justify-between rounded-[4px] border border-[#BFC9C1] bg-[#F2F4F0] px-3 py-2">
            <span className="text-sm font-semibold text-[#191C1A]">{user.name}</span>
            <span
              className={`tabular-mono inline-flex items-center gap-1 rounded-[4px] px-2 py-0.5 text-[11px] font-medium uppercase ${
                isAdmin ? "bg-[#EAF3EB] text-[#003824]" : "bg-[#E1E3DF] text-[#404943]"
              }`}
            >
              {isAdmin && <ShieldCheck className="h-3 w-3" aria-hidden="true" />}
              {user.role}
            </span>
          </div>

          <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className={mobileLinkClass("/")}
            >
              Upcoming events
            </Link>

            {isAdmin ? (
              <Link
                to="/scan"
                onClick={() => setMobileOpen(false)}
                className={mobileLinkClass("/scan")}
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                Camera scanner
              </Link>
            ) : (
              <Link
                to="/bookings"
                onClick={() => setMobileOpen(false)}
                className={mobileLinkClass("/bookings")}
              >
                My bookings
              </Link>
            )}

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                logout();
              }}
              className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-[4px] border border-[#BFC9C1] bg-white px-3 py-2 text-sm font-semibold text-[#404943] hover:bg-[#ECEFEA] hover:text-[#191C1A]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
