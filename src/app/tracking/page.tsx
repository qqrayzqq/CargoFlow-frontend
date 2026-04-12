"use client";

import { useEffect, useState } from "react";
import { useLazyQuery } from "@apollo/client/react";
import { useTheme } from "next-themes";
import { GET_SHIPMENT_BY_TRACKING_NUMBER } from "@/graphql/queries";
import { ShipmentStatusBadge } from "@/components/shipments/ShipmentStatusBadge";
import { ShipmentTimeline } from "@/components/shipments/ShipmentTimeline";
import {
  Search, Package, ArrowRight, AlertTriangle,
  MoveRight, Sun, Moon,
} from "lucide-react";
import Link from "next/link";
import { Shipment } from "@/types";
import { isAuthenticated } from "@/lib/auth";

/* ─────────────────────────────────────────────────────── */
/* Theme toggle                                            */
/* ─────────────────────────────────────────────────────── */
function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="h-8 w-8" />;

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      aria-label="Toggle theme"
      className="relative flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
    >
      <Sun
        className="h-4 w-4 transition-all duration-300"
        style={{
          opacity: theme === "dark" ? 1 : 0,
          transform: theme === "dark" ? "rotate(0deg) scale(1)" : "rotate(90deg) scale(0.5)",
          position: theme === "dark" ? "relative" : "absolute",
        }}
      />
      <Moon
        className="h-4 w-4 transition-all duration-300"
        style={{
          opacity: theme === "light" ? 1 : 0,
          transform: theme === "light" ? "rotate(0deg) scale(1)" : "rotate(-90deg) scale(0.5)",
          position: theme === "light" ? "relative" : "absolute",
        }}
      />
    </button>
  );
}

/* ─────────────────────────────────────────────────────── */
/* Search box                                             */
/* ─────────────────────────────────────────────────────── */
function SearchBox({
  value,
  onChange,
  onSubmit,
  loading,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  loading: boolean;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <form onSubmit={onSubmit} className="search-enter mx-auto w-full" style={{ maxWidth: 520, animationDelay: "580ms" }}>
      <div
        className="flex items-center rounded-md"
        style={{
          background: "var(--card)",
          border: focused
            ? "1px solid oklch(0.50 0.110 192)"
            : "1px solid oklch(0.28 0.022 192)",
          boxShadow: focused
            ? "0 0 0 3.5px oklch(0.60 0.115 192 / 0.18), 0 4px 20px oklch(0 0 0 / 0.25)"
            : "0 2px 12px oklch(0 0 0 / 0.18)",
          transition: "border-color 200ms cubic-bezier(0.16,1,0.3,1), box-shadow 200ms cubic-bezier(0.16,1,0.3,1)",
        }}
      >
        <Search
          className="ml-4 h-4 w-4 shrink-0 transition-colors duration-200"
          style={{ color: focused ? "oklch(0.62 0.115 192)" : "oklch(0.42 0.012 240)" }}
        />
        <input
          type="text"
          value={value}
          onChange={e => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="e.g. CF-123456789"
          className="flex-1 bg-transparent py-4 pl-3.5 pr-2 text-sm text-foreground outline-none placeholder:text-muted-foreground/50"
          style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.03em" }}
        />
        <button
          type="submit"
          disabled={loading || !value.trim()}
          className="btn-teal m-1.5 flex items-center gap-2 rounded px-5 py-2.5 text-sm font-semibold transition-all disabled:opacity-40"
          style={{ background: "var(--teal-btn)", color: "var(--teal-btn-fg)" }}
        >
          {loading ? (
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
          ) : (
            <>
              Track
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
              />
            </>
          )}
        </button>
      </div>
    </form>
  );
}

/* ─────────────────────────────────────────────────────── */
/* Page                                                    */
/* ─────────────────────────────────────────────────────── */
export default function TrackingPage() {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  const isAuth = mounted && isAuthenticated();

  const [getShipment, { data, loading, called }] = useLazyQuery<
    { getShipmentByTrackingNumber: Shipment },
    { trackingNumber: string }
  >(GET_SHIPMENT_BY_TRACKING_NUMBER);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const t = trackingNumber.trim();
    if (t) getShipment({ variables: { trackingNumber: t } });
  };

  const shipment = data?.getShipmentByTrackingNumber;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background">

      {/* ── Animated background layers ──────────────────── */}
      {/* Dot grid — drifts slowly */}
      <div
        aria-hidden
        className="dot-drift pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage: "radial-gradient(circle, oklch(0.52 0.008 240 / 0.16) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      {/* Primary teal glow — breathes */}
      <div
        aria-hidden
        className="glow-breathe pointer-events-none fixed z-0"
        style={{
          inset: 0,
          background: "radial-gradient(ellipse 760px 360px at 50% 40%, oklch(0.60 0.115 192 / 0.10), transparent)",
        }}
      />
      {/* Secondary accent — bottom corner, static */}
      <div
        aria-hidden
        className="pointer-events-none fixed bottom-0 right-0 z-0"
        style={{
          width: 600,
          height: 400,
          background: "radial-gradient(ellipse at 100% 100%, oklch(0.55 0.12 230 / 0.06), transparent)",
        }}
      />
      {/* Vignette — top */}
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[1] h-32 bg-gradient-to-b from-background to-transparent" />
      {/* Vignette — bottom */}
      <div aria-hidden className="pointer-events-none fixed inset-x-0 bottom-0 z-[1] h-32 bg-gradient-to-t from-background to-transparent" />

      {/* ── Nav ────────────────────────────────────────── */}
      <nav
        className="sticky top-0 z-40 border-b border-border/40 bg-background/70 backdrop-blur-md"
        style={{ WebkitBackdropFilter: "blur(12px)" }}
      >
        <div className="mx-auto flex h-12 max-w-5xl items-center justify-between px-6">
          <Link
            href="/tracking"
            className="flex items-center gap-2 text-sm font-semibold tracking-tight text-[oklch(0.40_0.165_192)] transition-opacity hover:opacity-70 dark:text-[oklch(0.73_0.185_192)]"
          >
            <Package className="h-[1.0625rem] w-[1.0625rem]" />
            CargoFlow
          </Link>

          <div className="flex items-center gap-1">
            <ThemeToggle />

            {mounted && (
              isAuth ? (
                <Link
                  href="/dashboard"
                  className="ml-1 flex items-center gap-1.5 rounded px-3 py-1.5 text-sm font-semibold text-[oklch(0.40_0.165_192)] transition-opacity hover:opacity-75 dark:text-[oklch(0.73_0.185_192)]"
                >
                  Dashboard <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="ml-1 px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    className="rounded border px-3.5 py-1.5 text-sm font-semibold transition-all hover:scale-[1.02]"
                    style={{
                      borderColor: "oklch(0.35 0.075 192)",
                      background: "oklch(0.18 0.040 192)",
                      color: "oklch(0.73 0.185 192)",
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = "oklch(0.22 0.055 192)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "oklch(0.18 0.040 192)"; }}
                  >
                    Get started
                  </Link>
                </>
              )
            )}
          </div>
        </div>
      </nav>

      {/* ── Hero ───────────────────────────────────────── */}
      <main className="relative z-10">
        <section className="mx-auto max-w-[600px] px-6 pb-16 pt-20 text-center">

          {/* Label */}
          <div
            className="hero-fade mb-7 flex items-center justify-center gap-3"
            style={{ animationDelay: "80ms" }}
          >
            <span className="block h-px w-10" style={{ background: "oklch(0.38 0.095 192)" }} />
            <span
              className="text-[10.5px] font-semibold uppercase tracking-[0.2em]"
              style={{ color: "oklch(0.55 0.100 192)" }}
            >
              Real-time logistics visibility
            </span>
            <span className="block h-px w-10" style={{ background: "oklch(0.38 0.095 192)" }} />
          </div>

          {/* Heading — two lines, each with own delay */}
          <h1
            className="mb-5 uppercase leading-[0.88] tracking-tight text-foreground"
            style={{ fontFamily: "var(--font-display)", fontSize: "clamp(3.5rem, 12vw, 5.5rem)" }}
          >
            <span
              className="hero-enter block"
              style={{ animationDelay: "200ms", fontWeight: 700 }}
            >
              Shipment
            </span>
            <span
              className="hero-enter block text-[oklch(0.40_0.165_192)] dark:text-[oklch(0.73_0.185_192)]"
              style={{ animationDelay: "320ms", fontWeight: 700 }}
            >
              Tracking
            </span>
          </h1>

          {/* Subtitle */}
          <p
            className="hero-enter-up mb-10 text-[0.9375rem] leading-relaxed text-muted-foreground"
            style={{ maxWidth: "38ch", margin: "0 auto 2.5rem", animationDelay: "460ms" }}
          >
            Enter a tracking number for live shipment status and full delivery history.
          </p>

          {/* Search box */}
          <SearchBox
            value={trackingNumber}
            onChange={setTrackingNumber}
            onSubmit={handleSearch}
            loading={loading}
          />

          {/* Caption */}
          <p
            className="hero-fade mt-3.5 text-xs"
            style={{ color: "oklch(0.40 0.008 240)", animationDelay: "720ms" }}
          >
            No account required — public tracking
          </p>

          {/* Not found */}
          {called && !loading && !shipment && (
            <div
              className="mx-auto mt-6 inline-flex animate-in fade-in items-center gap-2 rounded px-4 py-2.5 text-sm duration-200"
              style={{
                background: "oklch(0.16 0.055 27 / 0.6)",
                border: "1px solid oklch(0.34 0.110 27 / 0.5)",
                color: "oklch(0.72 0.18 27)",
              }}
            >
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              No shipment found for{" "}
              <span className="font-semibold" style={{ fontFamily: "var(--font-mono)" }}>
                {trackingNumber}
              </span>
            </div>
          )}
        </section>

        {/* ── Result ──────────────────────────────────── */}
        {shipment && (
          <section className="mx-auto max-w-[600px] px-6 pb-24">
            {/* Divider */}
            <div className="mb-8 flex animate-in fade-in items-center gap-4 duration-300">
              <div className="flex-1 border-t border-border/60" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Tracking result
              </span>
              <div className="flex-1 border-t border-border/60" />
            </div>

            {/* Tracking # + status */}
            <div
              className="mb-3 flex animate-in fade-in slide-in-from-bottom-2 items-center justify-between gap-4 duration-300"
              style={{ animationDelay: "50ms" }}
            >
              <div>
                <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Tracking number
                </p>
                <p className="text-sm font-semibold text-foreground" style={{ fontFamily: "var(--font-mono)" }}>
                  {shipment.trackingNumber}
                </p>
              </div>
              <ShipmentStatusBadge status={shipment.status} />
            </div>

            {/* Route */}
            <div
              className="mb-3 flex animate-in fade-in slide-in-from-bottom-2 items-stretch overflow-hidden rounded-md duration-300"
              style={{ border: "1px solid var(--border)", background: "var(--card)", animationDelay: "100ms" }}
            >
              <div className="flex-1 px-5 py-4">
                <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Origin</p>
                <p className="text-[1.375rem] font-bold leading-tight text-foreground">{shipment.fromAddress.city}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{shipment.fromAddress.country}</p>
              </div>
              <div
                className="flex items-center justify-center px-3"
                style={{ borderLeft: "1px solid var(--border)", borderRight: "1px solid var(--border)" }}
              >
                <MoveRight className="h-5 w-5" style={{ color: "oklch(0.42 0.100 192)" }} />
              </div>
              <div className="flex-1 px-5 py-4 text-right">
                <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Destination</p>
                <p className="text-[1.375rem] font-bold leading-tight text-foreground">{shipment.toAddress.city}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{shipment.toAddress.country}</p>
              </div>
            </div>

            {/* Parcels */}
            {shipment.parcels && shipment.parcels.length > 0 && (
              <div
                className="mb-3 animate-in fade-in slide-in-from-bottom-2 overflow-hidden rounded-md duration-300"
                style={{ border: "1px solid var(--border)", background: "var(--card)", animationDelay: "150ms" }}
              >
                <div className="px-5 py-2.5" style={{ borderBottom: "1px solid var(--border)" }}>
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                    Parcels · {shipment.parcels.length}
                  </p>
                </div>
                {shipment.parcels.map((p, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between px-5 py-3 text-sm"
                    style={i > 0 ? { borderTop: "1px solid var(--border)" } : undefined}
                  >
                    <span className="text-foreground">
                      <span style={{ fontFamily: "var(--font-mono)" }}>{p.weight}kg</span>
                      {" · "}
                      <span className="text-muted-foreground">{p.width}×{p.height}×{p.length} cm</span>
                      {p.description && <span className="text-muted-foreground"> · {p.description}</span>}
                    </span>
                    {p.isFragile && (
                      <span className="flex items-center gap-1 text-xs font-medium" style={{ color: "oklch(0.80 0.16 75)" }}>
                        <AlertTriangle className="h-3.5 w-3.5" /> Fragile
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Timeline */}
            <div
              className="animate-in fade-in slide-in-from-bottom-2 overflow-hidden rounded-md duration-300"
              style={{ border: "1px solid var(--border)", background: "var(--card)", animationDelay: "200ms" }}
            >
              <div className="px-5 py-2.5" style={{ borderBottom: "1px solid var(--border)" }}>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Journey history
                </p>
              </div>
              <div className="px-5 py-5">
                <ShipmentTimeline events={shipment.events ?? []} />
              </div>
            </div>
          </section>
        )}

        {/* Footer */}
        {!shipment && (
          <footer className="relative z-10 mt-4 border-t py-5 text-center" style={{ borderColor: "var(--border)" }}>
            <p className="text-xs" style={{ color: "oklch(0.35 0.008 240)" }}>
              © {new Date().getFullYear()} CargoFlow{" · "}
              <Link
                href="/login"
                className="transition-colors hover:text-muted-foreground"
                style={{ color: "oklch(0.42 0.008 240)" }}
              >
                Sign in
              </Link>
              {" · "}
              <Link
                href="/register"
                className="transition-colors hover:text-muted-foreground"
                style={{ color: "oklch(0.42 0.008 240)" }}
              >
                Register
              </Link>
            </p>
          </footer>
        )}
      </main>
    </div>
  );
}
