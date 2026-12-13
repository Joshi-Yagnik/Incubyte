import { CalendarCheck, QrCode, RotateCcw, ShieldCheck, Sparkles, Ticket } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

interface AuthSplitLayoutProps {
  topActionLabel: string;
  topActionTo: string;
  children: ReactNode;
}

export default function AuthSplitLayout({
  topActionLabel,
  topActionTo,
  children,
}: AuthSplitLayoutProps) {
  return (
    <main className="grid min-h-screen grid-cols-1 bg-[#F8FAF6] lg:grid-cols-2">
      {/* Left Animated Showcase Hero */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#041F15] via-[#003824] to-[#0B2D20] p-10 text-white lg:flex xl:p-14">
        {/* Atmospheric stage glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-[#1F5E43]/40 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 h-80 w-80 rounded-full bg-[#904D01]/25 blur-3xl"
        />

        {/* Subtle architectural grid overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(149,212,178,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(149,212,178,0.22) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        {/* Floating decorative tickets */}
        <div
          aria-hidden="true"
          className="animate-float-slow pointer-events-none absolute top-28 right-12 rounded-[6px] border border-white/20 bg-white/10 px-4 py-2.5 backdrop-blur-xs"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-[#95D4B2]">
            <Ticket className="h-4 w-4" />
            <span className="tabular-mono">TICKET · CON-2027</span>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="animate-float-medium pointer-events-none absolute right-14 bottom-32 rounded-[6px] border border-[#95D4B2]/30 bg-[#00462D]/80 px-4 py-2.5 backdrop-blur-xs"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-white">
            <QrCode className="h-4 w-4 text-[#95D4B2]" />
            <span className="tabular-mono">SINGLE-USE QR PASS</span>
          </div>
        </div>

        {/* Brand header */}
        <div className="relative z-10 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-[6px] border border-white/20 bg-[#00462D] text-[#95D4B2]">
            <Ticket className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-lg font-bold tracking-tight text-white">Stagepass</p>
            <p className="text-xs text-[#95D4B2]">Event Ticket Booking System</p>
          </div>
        </div>

        {/* Center hero copy & feature stack */}
        <div className="relative z-10 my-auto max-w-lg space-y-8 py-10">
          <div className="space-y-4">
            <h2 className="text-4xl font-bold leading-[1.12] tracking-[-0.03em] text-white xl:text-[44px]">
              Unlock{" "}
              <span className="bg-gradient-to-r from-[#95D4B2] to-[#FFEDE3] bg-clip-text text-transparent">
                Live Experiences.
              </span>
            </h2>
            <p className="text-base leading-relaxed text-[#DBE5DD]">
              Book tickets instantly for concerts, conferences, sports, and theatre with real-time
              seat availability and verified entry passes.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-start gap-3.5 rounded-[6px] border border-white/15 bg-white/10 p-4 backdrop-blur-xs">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] bg-[#1F5E43] text-[#95D4B2]">
                <CalendarCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-white">Real-Time Seating</h3>
                <p className="text-xs text-[#DBE5DD]">
                  Atomic seat tracking & instant reservation updates
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-[6px] border border-white/15 bg-white/10 p-4 backdrop-blur-xs">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] bg-[#904D01]/80 text-[#FFEDE3]">
                <QrCode className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-white">Instant Booking & QR Pass</h3>
                <p className="text-xs text-[#DBE5DD]">
                  Unique numeric code & single-use QR ticket verified at entry
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-[6px] border border-white/15 bg-white/10 p-4 backdrop-blur-xs">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] bg-[#1F5E43] text-[#95D4B2]">
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-white">Flexible Cancellations</h3>
                <p className="text-xs text-[#DBE5DD]">
                  Cancel unused bookings anytime before the event starts
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom capability pills */}
        <div className="relative z-10 flex flex-wrap items-center gap-3 text-xs text-[#DBE5DD]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#95D4B2]" aria-hidden="true" />
            PostgreSQL Atomic Transactions
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#95D4B2]" aria-hidden="true" />
            JWT Role-Based Access
          </span>
        </div>
      </aside>

      {/* Right Form Column */}
      <section className="flex min-h-screen flex-col justify-between px-4 py-6 sm:px-8 lg:px-10">
        {/* Top bar */}
        <div className="mx-auto flex w-full max-w-md flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-[4px] bg-[#00462D] text-white lg:hidden">
              <Ticket className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="rounded-full border border-[#DBE5DD] bg-[#EAF3EB] px-3 py-1 text-xs font-semibold text-[#003824]">
              Stagepass Portal
            </span>
          </div>

          <Link
            to={topActionTo}
            className="rounded-full border border-[#BFC9C1] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#00462D] transition-colors duration-120 hover:bg-[#EAF3EB]"
          >
            {topActionLabel}
          </Link>
        </div>

        {/* Centered card */}
        <div className="surface-enter mx-auto my-6 w-full max-w-md rounded-[6px] border border-[#BFC9C1] bg-white p-6 shadow-[0_10px_32px_rgba(0,70,45,0.06)] sm:p-8">
          {children}
        </div>

        {/* Subtle bottom spacer */}
        <p className="mx-auto w-full max-w-md text-center text-xs text-[#707973]">
          Stagepass · Event Ticket Booking &amp; QR Check-In
        </p>
      </section>
    </main>
  );
}
