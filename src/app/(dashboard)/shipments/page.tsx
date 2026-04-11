"use client";

import { useState } from "react";
import { useQuery } from "@apollo/client/react";
import { GET_MY_SHIPMENTS, GET_ALL_SHIPMENTS } from "@/graphql/queries";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { UserRole, Shipment, ShipmentStatus } from "@/types";
import { ShipmentStatusBadge } from "@/components/shipments/ShipmentStatusBadge";
import Link from "next/link";
import { Plus, Package, AlertTriangle, ChevronLeft, ChevronRight } from "lucide-react";

const STATUS_LABELS: Record<string, string> = {
  ALL: "All",
  CREATED: "Created",
  PICKED_UP: "Picked Up",
  IN_TRANSIT: "In Transit",
  AT_HUB: "At Hub",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  FAILED_ATTEMPT: "Failed Attempt",
  RETURNED: "Returned",
  CANCELLED: "Cancelled",
};

export default function ShipmentsPage() {
  const { role } = useCurrentUser();
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(0);
  const size = 20;

  const isManager = role === UserRole.MANAGER || role === UserRole.ADMIN;
  const query = isManager ? GET_ALL_SHIPMENTS : GET_MY_SHIPMENTS;

  const { data, loading } = useQuery<{
    getAllShipments?: Shipment[];
    getMyShipments?: Shipment[];
  }>(query, {
    variables: isManager ? { page, size } : {},
    fetchPolicy: "network-only",
  });

  const all: Shipment[] = isManager
    ? data?.getAllShipments ?? []
    : data?.getMyShipments ?? [];

  const filtered = statusFilter === "ALL"
    ? all
    : all.filter(s => s.status === statusFilter);

  const hasMore = isManager && all.length === size;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Shipments</h1>
          <p className="text-sm text-muted-foreground">
            {filtered.length} shipment{filtered.length !== 1 ? "s" : ""}
            {statusFilter !== "ALL" ? ` · ${STATUS_LABELS[statusFilter]}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Status filter */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={e => { setStatusFilter(e.target.value); setPage(0); }}
              className="rounded border px-3 py-1.5 pr-8 text-sm outline-none transition-colors appearance-none cursor-pointer"
              style={{ background: "var(--card)", borderColor: "var(--border)", color: "var(--foreground)" }}
            >
              {Object.entries(STATUS_LABELS).map(([val, label]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </select>
            <svg className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" viewBox="0 0 16 16" fill="currentColor">
              <path d="M4.5 6.5L8 10l3.5-3.5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            </svg>
          </div>

          <Link
            href="/shipments/new"
            className="btn-teal flex items-center gap-1.5 rounded px-3 py-1.5 text-sm font-semibold transition-colors"
            style={{ background: "var(--teal-btn)", color: "var(--teal-btn-fg)" }}
          >
            <Plus className="h-4 w-4" />
            New
          </Link>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        {loading ? (
          <div className="space-y-0">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-12 animate-pulse border-b border-border/50 bg-muted/30 last:border-0" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <Package className="h-8 w-8 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium text-foreground">No shipments</p>
              <p className="text-xs text-muted-foreground">
                {statusFilter !== "ALL" ? "Try a different filter" : "Create your first shipment"}
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  {[
                    "Tracking #",
                    "Status",
                    "Origin",
                    "Destination",
                    "Date",
                    ...(isManager ? ["Shipper"] : []),
                    "Flags",
                    "",
                  ].map(h => (
                    <th
                      key={h}
                      className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-muted-foreground last:text-right"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(s => (
                  <tr
                    key={s.id}
                    className="border-b border-border/50 transition-colors last:border-0 hover:bg-muted/30"
                  >
                    <td className="px-5 py-3.5">
                      <span className="font-mono text-[13px] text-foreground">{s.trackingNumber}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <ShipmentStatusBadge status={s.status} />
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">{s.fromAddress.city}</td>
                    <td className="px-5 py-3.5 text-muted-foreground">{s.toAddress.city}</td>
                    <td className="px-5 py-3.5 text-muted-foreground">
                      {new Date(s.createdAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    {isManager && (
                      <td className="px-5 py-3.5 text-muted-foreground">{s.shipper?.fullName ?? "—"}</td>
                    )}
                    <td className="px-5 py-3.5">
                      {s.parcels?.some(p => p.isFragile) && (
                        <span className="inline-flex items-center gap-1 text-xs text-[oklch(0.76_0.14_75)]">
                          <AlertTriangle className="h-3.5 w-3.5" /> Fragile
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/shipments/${s.id}`}
                        className="text-xs font-medium text-[oklch(0.38_0.162_192)] dark:text-[oklch(0.66_0.175_192)] transition-opacity hover:opacity-80"
                      >
                        View →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {isManager && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Page {page + 1}</span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="flex h-7 w-7 items-center justify-center rounded border border-border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setPage(p => p + 1)}
              disabled={!hasMore}
              className="flex h-7 w-7 items-center justify-center rounded border border-border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
