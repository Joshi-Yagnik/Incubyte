import { Calendar, Camera, LogOut, Menu, ShieldCheck, Ticket, X } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

interface NavItem {
  to: string;
  label: string;
  icon: typeof Calendar;
}

export default function Sidebar() {
  const { user, isAdmin, logout } = useAuth();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return null;

  const navItems: NavItem[] = [
    { to: "/", label: "Upcoming events", icon: Calendar },
    isAdmin
      ? { to: "/scan", label: "Camera scanner", icon: Camera }
      : { to: "/bookings", label: "My bookings", icon: Ticket },
  ];

  const renderLinks = (onNavigate?: () => void) =>
    navItems.map((item) => {
      const Icon = item.icon;
      const active = pathname === item.to;
      return (
        <Link
          key={item.to}
          to={item.to}
          aria-current={active ? "page" : undefined}
          onClick={onNavigate}
          className={`flex min-h-11 items-center gap-3 rounded-[4px] px-3 py-2 text-sm font-semibold transition-colors duration-120 ease-out ${
            active
              ? "bg-[#00462D] text-white"
              : "text-[#404943] hover:bg-[#F2F4F0] hover:text-[#191C1A]"
          }`}
        >
          <Icon className={`h-4 w-4 shrink-0 ${active ? "text-[#95D4B2]" : "text-[#707973]"}`} aria-hidden="true" />
          <span>{item.label}</span>
        </Link>
      );
    });

  return (
    <>
      {/* Desktop Sticky Left Sidebar */}
      <aside
        aria-label="Sidebar"
        className="hidden border-r border-[#BFC9C1] bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between"
      >
        <div>
          <div className="flex h-16 items-center gap-2.5 border-b border-[#ECEFEA] px-5">
            <Link
              to="/"
              className="flex items-center gap-2.5 text-[#191C1A] transition-colors duration-120 ease-out hover:text-[#00462D]"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] bg-[#00462D] text-white">
                <Ticket className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-base font-bold leading-5 tracking-[-0.02em]">Stagepass</p>
                <p className="text-[11px] font-medium text-[#707973]">
                  {isAdmin ? "Admin Console" : "Ticket Portal"}
                </p>
              </div>
            </Link>
          </div>

          <div className="p-4">
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#707973]">
              Navigation
            </p>
            <nav aria-label="Primary navigation" className="space-y-1.5">
              {renderLinks()}
            </nav>
          </div>
        </div>

        <div className="space-y-3 border-t border-[#BFC9C1] bg-[#F8FAF6] p-4">
          <div className="flex items-center gap-2.5 rounded-[4px] border border-[#BFC9C1] bg-white p-2.5">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#00462D] text-xs font-semibold text-white">
              {getInitials(user.name)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#191C1A]">{user.name}</p>
              <p className="truncate text-[11px] text-[#707973]">{user.email}</p>
            </div>
            <span
              className={`tabular-mono inline-flex shrink-0 items-center gap-1 rounded-[4px] px-1.5 py-0.5 text-[10px] font-medium uppercase ${
                isAdmin ? "bg-[#EAF3EB] text-[#003824]" : "bg-[#ECEFEA] text-[#404943]"
              }`}
            >
              {isAdmin && <ShieldCheck className="h-3 w-3" aria-hidden="true" />}
              {user.role}
            </span>
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-[4px] border border-[#BFC9C1] bg-white px-3 py-2 text-xs font-semibold text-[#404943] transition-colors duration-120 ease-out hover:bg-[#ECEFEA] hover:text-[#191C1A]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile & Tablet Top Header + Collapsible Sidebar Drawer */}
      <header className="sticky top-0 z-30 border-b border-[#BFC9C1] bg-white lg:hidden">
        <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 text-[#191C1A]"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] bg-[#00462D] text-white">
              <Ticket className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-[18px] font-semibold leading-6 tracking-[-0.1px]">
              Stagepass
            </span>
          </Link>

          <div className="flex items-center gap-2">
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
          <div className="border-t border-[#BFC9C1] bg-white px-4 py-4">
            <div className="mb-3 flex items-center justify-between rounded-[4px] border border-[#BFC9C1] bg-[#F2F4F0] px-3 py-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#191C1A]">{user.name}</p>
                <p className="truncate text-xs text-[#707973]">{user.email}</p>
              </div>
              <span
                className={`tabular-mono inline-flex shrink-0 items-center gap-1 rounded-[4px] px-2 py-0.5 text-[11px] font-medium uppercase ${
                  isAdmin ? "bg-[#EAF3EB] text-[#003824]" : "bg-[#E1E3DF] text-[#404943]"
                }`}
              >
                {isAdmin && <ShieldCheck className="h-3 w-3" aria-hidden="true" />}
                {user.role}
              </span>
            </div>

            <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
              {renderLinks(() => setMobileOpen(false))}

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
    </>
  );
}
