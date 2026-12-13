import { Camera, LogOut, ShieldCheck, Ticket } from "lucide-react";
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

  if (!user) return null;

  const tabClass = (path: string) =>
    `h-16 inline-flex items-center gap-1.5 border-b-2 text-sm font-semibold transition-colors duration-120 ease-out ${
      pathname === path
        ? "border-[#00462D] text-[#00462D]"
        : "border-transparent text-[#404943] hover:text-[#191C1A]"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-[#BFC9C1] bg-white">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-6 px-4 lg:px-8">
        <div className="flex items-center gap-6 sm:gap-8">
          <Link
            to="/"
            className="flex items-center gap-2 text-[#191C1A] transition-colors duration-120 ease-out hover:text-[#00462D]"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] bg-[#00462D] text-white">
              <Ticket className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-[18px] font-semibold leading-6 tracking-[-0.1px]">
              Stagepass
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="flex items-center gap-5 sm:gap-6">
            <Link
              to="/"
              aria-current={pathname === "/" ? "page" : undefined}
              className={tabClass("/")}
            >
              Upcoming events
            </Link>

            {isAdmin ? (
              <Link
                to="/scan"
                aria-current={pathname === "/scan" ? "page" : undefined}
                className={tabClass("/scan")}
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                Camera scanner
              </Link>
            ) : (
              <Link
                to="/bookings"
                aria-current={pathname === "/bookings" ? "page" : undefined}
                className={tabClass("/bookings")}
              >
                My bookings
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-[4px] border border-[#BFC9C1] bg-[#F2F4F0] px-3 py-1 sm:flex">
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
      </div>
    </header>
  );
}
