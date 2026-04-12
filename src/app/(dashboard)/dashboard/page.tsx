"use client";

import { useQuery } from "@apollo/client/react";
import { GET_MY_SHIPMENTS, GET_ALL_SHIPMENTS } from "@/graphql/queries";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { UserRole, Shipment, ShipmentStatus } from "@/types";
import { ShipmentStatusBadge } from "@/components/shipments/ShipmentStatusBadge";
import { Package, Truck, CheckCircle2, XCircle, ArrowRight, AlertTriangle } from "lucide-react";
import Link from "next/link";

function StatCard({
  label,
  value,
  icon: Icon,
  iconColor,
  valueColor,
  delay = 0,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  iconColor?: string;
  valueColor?: string;
  delay?: number;
}) {
  return (
    <div
      className="stat-enter rounded-lg border border-border bg-card px-5 py-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
      style={{
        animationDelay: `${delay}ms`,
        ["--tw-shadow" as string]: `0 8px 24px oklch(0 0 0 / 0.18)`,
      }}
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {label}
        </span>
        <Icon className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" style={{ color: iconColor ?? "var(--muted-foreground)" }} />
      </div>
      <span className="text-3xl font-bold tabular-nums" style={{ color: valueColor ?? "var(--foreground)" }}>{value}</span>
    </div>
  );
}

function TableSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="h-10 animate-pulse rounded bg-muted" />
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const { user, role } = useCurrentUser();

  const isManager = role === UserRole.MANAGER || role === UserRole.ADMIN;
  const query = isManager ? GET_ALL_SHIPMENTS : GET_MY_SHIPMENTS;

  const { data, loading } = useQuery<{
    getAllShipments?: Shipment[];
    getMyShipments?: Shipment[];
  }>(query, {
    variables: isManager ? { page: 0, size: 20 } : {},
    fetchPolicy: "network-only",
  });

  const shipments: Shipment[] = isManager
    ? data?.getAllShipments ?? []
    : data?.getMyShipments ?? [];

  const recent = shipments.slice(0, 8);

  const stats = {
    total: shipments.length,
    active: shipments.filter(
      s => s.status !== ShipmentStatus.DELIVERED && s.status !== ShipmentStatus.CANCELLED
    ).length,
    delivered: shipments.filter(s => s.status === ShipmentStatus.DELIVERED).length,
    cancelled: shipments.filter(s => s.status === ShipmentStatus.CANCELLED).length,
  };

  const hasFragile = (s: Shipment) => s.parcels?.some(p => p.isFragile) ?? false;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          {user?.fullName ? `Hello, ${user.fullName.split(" ")[0]}` : "Dashboard"}
        </h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total"     value={stats.total}     icon={Package}     iconColor="var(--teal-accent)"         delay={0}   />
        <StatCard label="Active"    value={stats.active}    icon={Truck}       iconColor="oklch(0.82 0.18 75)"  valueColor={stats.active    > 0 ? "oklch(0.82 0.18 75)"  : undefined} delay={60}  />
        <StatCard label="Delivered" value={stats.delivered} icon={CheckCircle2} iconColor="oklch(0.76 0.18 145)" valueColor={stats.delivered > 0 ? "oklch(0.76 0.18 145)" : undefined} delay={120} />
        <StatCard label="Cancelled" value={stats.cancelled} icon={XCircle}     iconColor="oklch(0.72 0.20 27)"  valueColor={stats.cancelled > 0 ? "oklch(0.72 0.20 27)"  : undefined} delay={180} />
      </div>

      {/* Recent shipments */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">Recent Shipments</h2>
          <Link
            href="/shipments"
            className="flex items-center gap-1 text-xs font-medium text-[oklch(0.38_0.162_192)] dark:text-[oklch(0.66_0.175_192)] transition-opacity hover:opacity-80"
          >
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-hidden rounded-lg border border-border bg-card">
          {loading ? (
            <div className="p-4">
              <TableSkeleton />
            </div>
          ) : recent.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-16 text-center">
              <Package className="h-8 w-8 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">No shipments yet</p>
                <p className="text-xs text-muted-foreground">Create your first shipment to get started</p>
              </div>
              <Link
                href="/shipments/new"
                className="btn-teal mt-2 rounded px-4 py-1.5 text-sm font-semibold transition-colors"
                style={{ background: "var(--teal-btn)", color: "var(--teal-btn-fg)" }}
              >
                New shipment
              </Link>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                    Tracking #
                  </th>
                  <th className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                    Status
                  </th>
                  <th className="hidden px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-widest text-muted-foreground md:table-cell">
                    Route
                  </th>
                  <th className="hidden px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-widest text-muted-foreground lg:table-cell">
                    Date
                  </th>
                  <th className="hidden px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-widest text-muted-foreground sm:table-cell">
                    Flags
                  </th>
                  <th className="px-4 py-2.5 text-right text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                    &nbsp;
                  </th>
                </tr>
              </thead>
              <tbody>
                {recent.map((s, i) => (
                  <tr
                    key={s.id}
                    className="row-enter border-b border-border/50 transition-colors last:border-0 hover:bg-muted/30"
                    style={{ animationDelay: `${i * 35}ms` }}
                  >
                    <td className="px-4 py-3">
                      <span className="font-mono text-[13px] text-foreground">{s.trackingNumber}</span>
                    </td>
                    <td className="px-4 py-3">
                      <ShipmentStatusBadge status={s.status} />
                    </td>
                    <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                      {s.fromAddress.city} → {s.toAddress.city}
                    </td>
                    <td className="hidden px-4 py-3 text-muted-foreground lg:table-cell">
                      {new Date(s.createdAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="hidden px-4 py-3 sm:table-cell">
                      {hasFragile(s) && (
                        <span className="inline-flex items-center gap-1 text-xs text-[oklch(0.76_0.14_75)]">
                          <AlertTriangle className="h-3.5 w-3.5" /> Fragile
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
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
          )}
        </div>
      </div>
    </div>
  );
}
