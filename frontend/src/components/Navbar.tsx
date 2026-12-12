import { Calendar, LogOut, ShieldCheck, Ticket, User as UserIcon } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { pathname } = useLocation();

  if (!user) return null;

  const linkClass = (path: string) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
      pathname === path
        ? "bg-indigo-50 text-indigo-700"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <Ticket className="h-5 w-5" />
            </span>
            <span>StagePass</span>
          </Link>

          <nav className="flex items-center gap-1">
            <Link to="/" className={linkClass("/")}>
              <Calendar className="h-4 w-4" />
              Events
            </Link>
            <Link to="/bookings" className={linkClass("/bookings")}>
              <Ticket className="h-4 w-4" />
              My Bookings
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm">
            {isAdmin ? (
              <ShieldCheck className="h-4 w-4 text-indigo-600" />
            ) : (
              <UserIcon className="h-4 w-4 text-slate-500" />
            )}
            <span className="font-medium text-slate-800">{user.name}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold uppercase ${
                isAdmin ? "bg-indigo-100 text-indigo-700" : "bg-slate-200 text-slate-700"
              }`}
            >
              {user.role}
            </span>
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
