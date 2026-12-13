import jsQR from "jsqr";
import {
  AlertTriangle,
  Camera,
  CameraOff,
  CheckCircle2,
  QrCode,
  Search,
  Ticket,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { getAllPasses, scanTicketPass } from "../api/client";
import type { BookingItem } from "../types/api";
import { formatConciseDate } from "../utils/format";

type PassFilter = "all" | "unused" | "used" | "cancelled";

export default function ScannerPage() {
  const [passes, setPasses] = useState<BookingItem[]>([]);
  const [loadingPasses, setLoadingPasses] = useState(true);
  const [filter, setFilter] = useState<PassFilter>("all");
  const [query, setQuery] = useState("");
  const [manualCode, setManualCode] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<{
    type: "success" | "error";
    title: string;
    detail: string;
    booking?: BookingItem;
  } | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const lastScannedRef = useRef<{ code: string; at: number } | null>(null);
  const verifyingRef = useRef(false);

  const loadPasses = useCallback(async () => {
    setLoadingPasses(true);
    try {
      const data = await getAllPasses();
      setPasses(data);
    } catch (err) {
      setScanResult({
        type: "error",
        title: "Unable to load passes",
        detail: err instanceof Error ? err.message : "Failed to load issued passes.",
      });
    } finally {
      setLoadingPasses(false);
    }
  }, []);

  useEffect(() => {
    void loadPasses();
  }, [loadPasses]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const verifyTicketCode = useCallback(async (rawCode: string) => {
    const code = rawCode.trim();
    if (!code || verifyingRef.current) return;

    verifyingRef.current = true;
    setSubmitting(true);
    try {
      const verified = await scanTicketPass(code);
      setPasses((prev) => prev.map((p) => (p.id === verified.id ? verified : p)));
      setScanResult({
        type: "success",
        title: "Entry confirmed",
        detail: `${verified.userName ?? "Guest"} checked in for ${verified.event.name} (${verified.tickets} ${verified.tickets === 1 ? "ticket" : "tickets"}).`,
        booking: verified,
      });
      setManualCode("");
    } catch (err) {
      setScanResult({
        type: "error",
        title: "Check-in rejected",
        detail: err instanceof Error ? err.message : "Unable to verify ticket code.",
      });
    } finally {
      verifyingRef.current = false;
      setSubmitting(false);
    }
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError("Camera access is not supported in this browser. Enter the ticket code manually.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err) {
      setCameraError(
        err instanceof Error
          ? `Camera unavailable: ${err.message}. You can verify passes manually below.`
          : "Camera permission denied. Enter the ticket code manually below."
      );
      stopCamera();
    }
  };

  useEffect(() => {
    if (!cameraActive) return;

    const timer = window.setInterval(() => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.readyState < 2) return;
      if (video.videoWidth === 0 || video.videoHeight === 0) return;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const decoded = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "dontInvert",
      });

      if (decoded?.data) {
        const now = Date.now();
        const prev = lastScannedRef.current;
        if (prev && prev.code === decoded.data && now - prev.at < 2500) {
          return;
        }
        lastScannedRef.current = { code: decoded.data, at: now };
        void verifyTicketCode(decoded.data);
      }
    }, 150);

    return () => {
      window.clearInterval(timer);
    };
  }, [cameraActive, verifyTicketCode]);

  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    void verifyTicketCode(manualCode);
  };

  const filteredPasses = useMemo(() => {
    const q = query.trim().toLowerCase();
    return passes.filter((p) => {
      if (filter === "unused" && (p.isUsed || p.status === "cancelled")) return false;
      if (filter === "used" && !p.isUsed) return false;
      if (filter === "cancelled" && p.status !== "cancelled") return false;
      if (!q) return true;
      return (
        p.ticketCode.toLowerCase().includes(q) ||
        (p.userName ?? "").toLowerCase().includes(q) ||
        (p.userEmail ?? "").toLowerCase().includes(q) ||
        p.event.name.toLowerCase().includes(q) ||
        p.event.eventCode.toLowerCase().includes(q)
      );
    });
  }, [passes, filter, query]);

  const stats = useMemo(() => {
    const validUnused = passes.filter((p) => p.status === "confirmed" && !p.isUsed).length;
    const checkedIn = passes.filter((p) => p.isUsed).length;
    return { total: passes.length, validUnused, checkedIn };
  }, [passes]);

  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <section className="flex flex-col justify-between gap-4 rounded-[6px] border border-[#00462D] bg-[#00462D] p-5 text-white sm:flex-row sm:items-center sm:p-6">
        <div className="min-w-0">
          <h1 className="text-[26px] font-bold leading-[32px] tracking-[-0.5px] sm:text-[34px] sm:leading-[40px]">
            Camera ticket scanner
          </h1>
          <p className="mt-1 text-sm text-[#95D4B2]">
            Scan a guest&apos;s QR code via camera or enter their pass code. Each QR code works once only.
          </p>
        </div>

        <div className="grid w-full grid-cols-2 gap-3 sm:flex sm:w-auto sm:items-center">
          <div className="rounded-[4px] border border-white/20 bg-[#1F5E43] px-3.5 py-2 text-center">
            <p className="text-[11px] font-semibold uppercase text-[#95D4B2]">Ready</p>
            <p className="tabular-mono text-lg font-bold text-white">{stats.validUnused}</p>
          </div>
          <div className="rounded-[4px] border border-white/20 bg-[#1F5E43] px-3.5 py-2 text-center">
            <p className="text-[11px] font-semibold uppercase text-[#95D4B2]">Checked in</p>
            <p className="tabular-mono text-lg font-bold text-white">{stats.checkedIn}</p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="min-w-0 space-y-4 lg:col-span-5">
          <div className="rounded-[6px] border border-[#BFC9C1] bg-white p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#191C1A]">Live camera scan</h2>
              {cameraActive ? (
                <button
                  type="button"
                  onClick={stopCamera}
                  className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#BA1A1A]/30 bg-[#FFDAD6] px-3 py-1.5 text-xs font-semibold text-[#93000A] transition-colors duration-120 hover:bg-[#BA1A1A] hover:text-white"
                >
                  <CameraOff className="h-3.5 w-3.5" aria-hidden="true" />
                  Stop camera
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startCamera}
                  className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#00462D] px-3 py-1.5 text-xs font-semibold text-white transition-colors duration-120 hover:bg-[#1F5E43]"
                >
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  Start camera
                </button>
              )}
            </div>

            <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-[4px] border border-[#BFC9C1] bg-[#191C1A]">
              <video
                ref={videoRef}
                playsInline
                muted
                className={`h-full w-full object-cover ${cameraActive ? "block" : "hidden"}`}
              />
              <canvas ref={canvasRef} className="hidden" />

              {cameraActive ? (
                <div className="pointer-events-none absolute inset-6 rounded-[4px] border-2 border-dashed border-[#95D4B2]/80" />
              ) : (
                <div className="flex flex-col items-center gap-2 p-6 text-center text-[#EFF1ED]">
                  <QrCode className="h-10 w-10 text-[#95D4B2]" aria-hidden="true" />
                  <p className="text-sm font-semibold">Camera preview is paused</p>
                  <p className="text-xs text-[#BFC9C1]">
                    Click &ldquo;Start camera&rdquo; to scan a guest&apos;s QR ticket pass.
                  </p>
                </div>
              )}
            </div>

            {cameraError && (
              <div className="mt-3 rounded-[4px] border border-[#904D01]/30 bg-[#FFEDE3] px-3 py-2 text-xs font-medium text-[#6E3900]">
                {cameraError}
              </div>
            )}

            <form
              onSubmit={handleManualSubmit}
              className="mt-4 space-y-3 border-t border-[#ECEFEA] pt-4"
            >
              <div>
                <label
                  htmlFor="scan-ticket-code"
                  className="mb-1 block text-xs font-semibold text-[#404943]"
                >
                  Ticket code (manual entry)
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    id="scan-ticket-code"
                    type="text"
                    required
                    value={manualCode}
                    onChange={(e) => setManualCode(e.target.value)}
                    placeholder="Enter 8-digit pass code..."
                    className="tabular-mono min-h-10 w-full min-w-0 rounded-[4px] border border-[#BFC9C1] bg-white px-3 py-2 text-sm text-[#191C1A] placeholder:text-[#707973] focus:border-[#00462D] focus:outline-none focus:ring-2 focus:ring-[#00462D]/15 sm:flex-1"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="min-h-10 w-full shrink-0 rounded-[4px] bg-[#00462D] px-4 py-2 text-sm font-semibold text-white transition-colors duration-120 hover:bg-[#1F5E43] disabled:opacity-60 sm:w-auto"
                  >
                    {submitting ? "Verifying..." : "Verify & check in"}
                  </button>
                </div>
              </div>
            </form>
          </div>

          {scanResult && (
            <div
              role="status"
              className={`rounded-[6px] border p-4 ${
                scanResult.type === "success"
                  ? "border-[#0D5137]/30 bg-[#EAF3EB] text-[#003824]"
                  : "border-[#BA1A1A]/30 bg-[#FFDAD6] text-[#93000A]"
              }`}
            >
              <div className="flex items-start gap-2.5">
                {scanResult.type === "success" ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0D5137]" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#BA1A1A]" />
                )}
                <div className="space-y-1">
                  <p className="text-sm font-bold">{scanResult.title}</p>
                  <p className="text-sm">{scanResult.detail}</p>
                  {scanResult.booking && (
                    <p className="tabular-mono text-xs">
                      Pass {scanResult.booking.ticketCode} · {scanResult.booking.event.eventCode} ·{" "}
                      {scanResult.booking.tickets} Admit
                      {scanResult.booking.checkedInAt
                        ? ` · ${formatConciseDate(scanResult.booking.checkedInAt)}`
                        : ""}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>

        <section className="min-w-0 rounded-[6px] border border-[#BFC9C1] bg-white p-4 sm:p-5 lg:col-span-7">
          <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h2 className="text-base font-semibold text-[#191C1A]">Issued ticket passes</h2>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "unused", label: "Ready" },
                  { id: "used", label: "Checked in" },
                  { id: "cancelled", label: "Cancelled" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors duration-120 ${
                    filter === item.id
                      ? "border-[#00462D] bg-[#00462D] text-white"
                      : "border-[#BFC9C1] bg-[#F2F4F0] text-[#404943] hover:bg-[#DBE5DD]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative mb-4">
            <Search
              className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#707973]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by ticket code, guest name, or event..."
              className="w-full rounded-[4px] border border-[#BFC9C1] bg-white py-2 pr-3 pl-9 text-sm text-[#191C1A] placeholder:text-[#707973] focus:border-[#00462D] focus:outline-none focus:ring-2 focus:ring-[#00462D]/15"
            />
          </div>

          {loadingPasses ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-16 animate-pulse rounded-[4px] border border-[#ECEFEA] bg-[#F2F4F0]"
                />
              ))}
            </div>
          ) : filteredPasses.length === 0 ? (
            <div className="rounded-[4px] border border-dashed border-[#BFC9C1] p-8 text-center">
              <Ticket className="mx-auto mb-2 h-8 w-8 text-[#707973]" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#191C1A]">No ticket passes found</p>
              <p className="mt-1 text-xs text-[#404943]">
                Issued QR ticket codes appear here as soon as users book events.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#ECEFEA] rounded-[4px] border border-[#BFC9C1]">
              {filteredPasses.map((p) => {
                const isCancelled = p.status === "cancelled";
                return (
                  <div
                    key={p.id}
                    className="flex flex-col justify-between gap-3 p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="tabular-mono rounded-[4px] border border-[#DBE5DD] bg-[#F2F4F0] px-2 py-0.5 text-xs font-semibold text-[#191C1A]">
                          {p.ticketCode}
                        </span>
                        <span className="break-words text-sm font-semibold text-[#191C1A]">
                          {p.userName ?? `User #${p.userId}`}
                        </span>
                        <span className="text-xs text-[#404943]">
                          · {p.tickets} {p.tickets === 1 ? "ticket" : "tickets"}
                        </span>
                      </div>
                      <p className="break-words text-xs text-[#404943]">
                        {p.event.name} ({p.event.eventCode})
                        {p.userEmail ? ` · ${p.userEmail}` : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {isCancelled ? (
                        <span className="rounded-[4px] bg-[#FFDAD6] px-2.5 py-1 text-xs font-semibold text-[#93000A]">
                          Cancelled
                        </span>
                      ) : p.isUsed ? (
                        <span className="rounded-[4px] bg-[#FFEDE3] px-2.5 py-1 text-xs font-semibold text-[#6E3900]">
                          Checked in
                        </span>
                      ) : (
                        <>
                          <span className="rounded-[4px] bg-[#EAF3EB] px-2.5 py-1 text-xs font-semibold text-[#003824]">
                            Ready
                          </span>
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() => verifyTicketCode(p.ticketCode)}
                            className="rounded-[4px] border border-[#00462D] px-2.5 py-1 text-xs font-semibold text-[#00462D] transition-colors duration-120 hover:bg-[#00462D] hover:text-white"
                          >
                            Check in
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
