import { Calendar, LogOut, ShieldCheck, Ticket, User as UserIcon } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { pathname } = useLocation();

  if (!user) return null;

  const linkClass = (path: string) =>
    `inline-flex items-center gap-1.5 rounded-[4px] px-3 py-1.5 text-sm font-semibold transition duration-120 ease-out ${
      pathname === path
        ? "bg-[#00462D] text-white"
        : "text-[#404943] hover:bg-[#ECEFEA] hover:text-[#191C1A]"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-[#BFC9C1] bg-white">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 py-3 lg:px-8">
        <div className="flex items-center gap-6">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#191C1A]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-[4px] bg-[#00462D] text-white">
              <Ticket className="h-4 w-4" />
            </span>
            <span className="font-[var(--font-display)] tracking-[-0.02em]">Stagepass</span>
          </Link>

          <nav className="flex items-center gap-1.5">
            <Link to="/" className={linkClass("/")}>
              <Calendar className="h-4 w-4" />
              Events
            </Link>
            <Link to="/bookings" className={linkClass("/bookings")}>
              <Ticket className="h-4 w-4" />
              My bookings
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-[4px] border border-[#BFC9C1] bg-[#F2F4F0] px-3 py-1.5 text-sm">
            {isAdmin ? (
              <ShieldCheck className="h-4 w-4 text-[#00462D]" />
            ) : (
              <UserIcon className="h-4 w-4 text-[#404943]" />
            )}
            <span className="font-semibold text-[#191C1A]">{user.name}</span>
            <span
              className={`tabular-mono rounded-[4px] px-1.5 py-0.5 text-[11px] font-medium uppercase ${
                isAdmin
                  ? "bg-[#EAF3EB] text-[#003824]"
                  : "bg-[#E1E3DF] text-[#404943]"
              }`}
            >
              {user.role}
            </span>
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#BFC9C1] bg-white px-3 py-1.5 text-sm font-semibold text-[#404943] transition duration-120 ease-out hover:bg-[#ECEFEA] hover:text-[#191C1A]"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
