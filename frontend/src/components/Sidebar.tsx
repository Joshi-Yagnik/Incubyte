import { Calendar, Camera, LogOut, MapPin, Menu, ShieldCheck, Ticket, X } from "lucide-react";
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
    { to: "/map", label: "Event map", icon: MapPin },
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
          className={`flex min-h-11 items-center gap-3 rounded-[6px] px-3 py-2 text-sm font-semibold transition-colors duration-120 ease-out ${
            active
              ? "border border-[#256D52] bg-[#124B36] text-white shadow-sm"
              : "border border-transparent text-[#B8D8CA] hover:bg-[#0D3C2B] hover:text-white"
          }`}
        >
          <Icon
            className={`h-4 w-4 shrink-0 ${active ? "text-[#6EE7B7]" : "text-[#7BB59D]"}`}
            aria-hidden="true"
          />
          <span>{item.label}</span>
        </Link>
      );
    });

  return (
    <>
      {/* Desktop Sticky Deep-Forest Left Sidebar */}
      <aside
        aria-label="Sidebar"
        className="hidden border-r border-[#164A37] bg-[#062B1E] text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between"
      >
        <div>
          <div className="flex h-16 items-center gap-2.5 border-b border-[#164A37] px-5">
            <Link
              to="/"
              className="flex items-center gap-2.5 text-white transition-opacity duration-120 ease-out hover:opacity-90"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] bg-[#158059] text-white shadow-sm">
                <Ticket className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-base font-bold leading-5 tracking-[-0.02em] text-white">
                  Stagepass
                </p>
                <p className="text-[11px] font-medium text-[#86BFA7]">
                  {isAdmin ? "Admin Console" : "Ticket Portal"}
                </p>
              </div>
            </Link>
          </div>

          <div className="p-4">
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6EA890]">
              Navigation
            </p>
            <nav aria-label="Primary navigation" className="space-y-1.5">
              {renderLinks()}
            </nav>
          </div>
        </div>

        <div className="space-y-3 border-t border-[#164A37] bg-[#052318] p-4">
          <div className="flex items-center gap-2.5 rounded-[6px] border border-[#1B5741] bg-[#0B3A28] p-2.5">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#158059] text-xs font-semibold text-white">
              {getInitials(user.name)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">{user.name}</p>
              <p className="truncate text-[11px] text-[#86BFA7]">{user.email}</p>
            </div>
            <span
              className={`tabular-mono inline-flex shrink-0 items-center gap-1 rounded-[4px] px-1.5 py-0.5 text-[10px] font-medium uppercase ${
                isAdmin ? "bg-[#175B43] text-[#A7F3D0]" : "bg-[#124B36] text-[#B8D8CA]"
              }`}
            >
              {isAdmin && <ShieldCheck className="h-3 w-3" aria-hidden="true" />}
              {user.role}
            </span>
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-[6px] border border-[#1E5C45] bg-transparent px-3 py-2 text-xs font-semibold text-[#D6EDE2] transition-colors duration-120 ease-out hover:bg-[#0F4733] hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile & Tablet Dark Top Header + Collapsible Drawer */}
      <header className="sticky top-0 z-30 border-b border-[#164A37] bg-[#062B1E] text-white lg:hidden">
        <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 text-white"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] bg-[#158059] text-white">
              <Ticket className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-[18px] font-semibold leading-6 tracking-[-0.1px]">
              Stagepass
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#158059] text-xs font-semibold text-white">
              {getInitials(user.name)}
            </span>
            <button
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-[6px] border border-[#1E5C45] bg-[#0B3A28] text-white hover:bg-[#124B36]"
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
          <div className="border-t border-[#164A37] bg-[#062B1E] px-4 py-4">
            <div className="mb-3 flex items-center justify-between rounded-[6px] border border-[#1B5741] bg-[#0B3A28] px-3 py-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{user.name}</p>
                <p className="truncate text-xs text-[#86BFA7]">{user.email}</p>
              </div>
              <span
                className={`tabular-mono inline-flex shrink-0 items-center gap-1 rounded-[4px] px-2 py-0.5 text-[11px] font-medium uppercase ${
                  isAdmin ? "bg-[#175B43] text-[#A7F3D0]" : "bg-[#124B36] text-[#B8D8CA]"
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
                className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-[6px] border border-[#1E5C45] bg-[#0B3A28] px-3 py-2 text-sm font-semibold text-[#D6EDE2] hover:bg-[#124B36] hover:text-white"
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
