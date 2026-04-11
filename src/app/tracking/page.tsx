"use client";

import { useEffect, useState } from "react";
import { useLazyQuery } from "@apollo/client/react";
import { GET_SHIPMENT_BY_TRACKING_NUMBER } from "@/graphql/queries";
import { ShipmentStatusBadge } from "@/components/shipments/ShipmentStatusBadge";
import { ShipmentTimeline } from "@/components/shipments/ShipmentTimeline";
import { Search, Package, ArrowRight, AlertTriangle, MoveRight } from "lucide-react";
import Link from "next/link";
import { Shipment } from "@/types";
import { isAuthenticated } from "@/lib/auth";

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
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-12 max-w-4xl items-center justify-between px-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-[15px] font-semibold tracking-tight text-[oklch(0.40_0.165_192)] dark:text-[oklch(0.73_0.185_192)]"
          >
            <Package className="h-4 w-4" />
            CargoFlow
          </Link>
          {mounted && (
            isAuth ? (
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 rounded px-3 py-1.5 text-sm font-semibold text-[oklch(0.40_0.165_192)] dark:text-[oklch(0.73_0.185_192)] transition-opacity hover:opacity-75"
              >
                Dashboard <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <Link
                href="/login"
                className="rounded border border-border px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                Sign in
              </Link>
            )
          )}
        </div>
      </nav>

      <main className="mx-auto max-w-2xl px-4 py-16 space-y-10">
        {/* Hero */}
        <div className="space-y-3 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[oklch(0.88_0.028_192)] dark:bg-[oklch(0.23_0.068_192)]">
            <Search className="h-5 w-5 text-[oklch(0.40_0.165_192)] dark:text-[oklch(0.73_0.185_192)]" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Track your shipment</h1>
          <p className="text-[oklch(0.62_0.016_240)]">Enter a tracking number to see live status and delivery history</p>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={trackingNumber}
              onChange={e => setTrackingNumber(e.target.value)}
              placeholder="e.g. CF-123456789"
              className="w-full rounded-md border border-border bg-card py-3 pl-10 pr-3 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors focus:border-[oklch(0.66_0.175_192)] focus:ring-2 focus:ring-[oklch(0.66_0.175_192)/0.25]"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !trackingNumber.trim()}
            className="btn-teal rounded-md px-6 py-3 text-sm font-bold tracking-wide transition-all disabled:opacity-55"
            style={{ background: "var(--teal-btn)", color: "var(--teal-btn-fg)" }}
          >
            {loading ? "Searching…" : "Track"}
          </button>
        </form>

        {/* Not found */}
        {called && !loading && !shipment && (
          <div className="flex items-start gap-3 rounded-lg border border-[oklch(0.34_0.12_27)] bg-[oklch(0.16_0.06_27)] px-4 py-3.5 text-sm text-[oklch(0.74_0.18_27)]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            No shipment found for <span className="font-semibold">&ldquo;{trackingNumber}&rdquo;</span>. Check the tracking number and try again.
          </div>
        )}

        {/* Result */}
        {shipment && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-200">
            {/* Overview card */}
            <div
              className="rounded-lg border bg-card p-5"
              style={{ borderColor: "oklch(0.30 0.040 192)" }}
            >
              {/* Tracking number + status */}
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Tracking number</p>
                  <p className="font-mono text-sm font-semibold text-foreground">{shipment.trackingNumber}</p>
                </div>
                <ShipmentStatusBadge status={shipment.status} />
              </div>

              {/* Origin → Destination */}
              <div className="flex items-center gap-4">
                <div className="min-w-0 flex-1">
                  <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Origin</p>
                  <p className="text-xl font-bold text-foreground truncate">{shipment.fromAddress.city}</p>
                  <p className="text-xs text-muted-foreground">{shipment.fromAddress.country}</p>
                </div>

                <div className="shrink-0 flex flex-col items-center gap-1 px-2">
                  <MoveRight className="h-5 w-5 text-[oklch(0.38_0.162_192)] dark:text-[oklch(0.66_0.175_192)]" />
                </div>

                <div className="min-w-0 flex-1 text-right">
                  <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Destination</p>
                  <p className="text-xl font-bold text-foreground truncate">{shipment.toAddress.city}</p>
                  <p className="text-xs text-muted-foreground">{shipment.toAddress.country}</p>
                </div>
              </div>

              {/* Parcels */}
              {shipment.parcels && shipment.parcels.length > 0 && (
                <div className="mt-5 space-y-1.5 border-t border-border pt-4">
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                    Parcels · {shipment.parcels.length}
                  </p>
                  {shipment.parcels.map((p, i) => (
                    <div key={i} className="flex items-center justify-between rounded-md bg-muted/40 px-3 py-2.5">
                      <div className="flex items-center gap-3">
                        <Package className="h-4 w-4 shrink-0 text-[oklch(0.38_0.162_192)] dark:text-[oklch(0.66_0.175_192)]" />
                        <span className="text-sm text-foreground">
                          {p.weight}kg · {p.width}×{p.height}×{p.length}cm
                          {p.description ? ` · ${p.description}` : ""}
                        </span>
                      </div>
                      {p.isFragile && (
                        <span className="flex items-center gap-1 text-xs font-medium text-[oklch(0.80_0.16_75)]">
                          <AlertTriangle className="h-3.5 w-3.5" /> Fragile
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Timeline card */}
            <div className="rounded-lg border border-border bg-card p-5">
              <h3 className="mb-5 text-[11px] font-semibold uppercase tracking-widest text-[oklch(0.62_0.018_240)]">
                Journey history
              </h3>
              <ShipmentTimeline events={shipment.events ?? []} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
