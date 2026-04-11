"use client";

import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import { GET_ALL_SHIPMENTS, GET_ALL_CARRIERS } from "@/graphql/queries";
import { UPDATE_SHIPMENT_STATUS, ASSIGN_CARRIER } from "@/graphql/mutations";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { UserRole, Shipment, ShipmentStatus, Carrier } from "@/types";
import { ShipmentStatusBadge } from "@/components/shipments/ShipmentStatusBadge";
import { toast } from "react-hot-toast";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Settings2,
  AlertTriangle,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";

const SELECT_CLASS =
  "w-full rounded border px-3 py-2 text-sm text-foreground outline-none transition-colors cursor-pointer focus:border-[oklch(0.66_0.175_192)] focus:ring-1 focus:ring-[oklch(0.66_0.175_192)]";

const STATUS_OPTIONS = Object.values(ShipmentStatus);

const VALID_TRANSITIONS: Partial<Record<ShipmentStatus, ShipmentStatus[]>> = {
  [ShipmentStatus.CREATED]:           [ShipmentStatus.PICKED_UP, ShipmentStatus.CANCELLED],
  [ShipmentStatus.PICKED_UP]:         [ShipmentStatus.IN_TRANSIT, ShipmentStatus.CANCELLED],
  [ShipmentStatus.IN_TRANSIT]:        [ShipmentStatus.AT_HUB, ShipmentStatus.CANCELLED],
  [ShipmentStatus.AT_HUB]:            [ShipmentStatus.OUT_FOR_DELIVERY, ShipmentStatus.CANCELLED],
  [ShipmentStatus.OUT_FOR_DELIVERY]:  [ShipmentStatus.DELIVERED, ShipmentStatus.FAILED_ATTEMPT, ShipmentStatus.CANCELLED],
  [ShipmentStatus.FAILED_ATTEMPT]:    [ShipmentStatus.OUT_FOR_DELIVERY, ShipmentStatus.RETURNED, ShipmentStatus.CANCELLED],
};

function ActionsDialog({ shipment, carriers, onDone }: {
  shipment: Shipment;
  carriers: Carrier[];
  onDone: () => void;
}) {
  const nextOptions = VALID_TRANSITIONS[shipment.status] ?? [];
  const [status, setStatus] = useState<ShipmentStatus>(nextOptions[0] ?? shipment.status);
  const [carrierId, setCarrierId] = useState(shipment.carrier?.id ?? "");

  const [updateStatus] = useMutation(UPDATE_SHIPMENT_STATUS, {
    onCompleted: () => { toast.success("Status updated"); onDone(); },
    onError: e => toast.error(e.message),
  });
  const [assignCarrier] = useMutation(ASSIGN_CARRIER, {
    onCompleted: () => { toast.success("Carrier assigned"); onDone(); },
    onError: e => toast.error(e.message),
  });

  const selectStyle = {
    background: "var(--input)",
    borderColor: "var(--border)",
    color: "var(--foreground)",
  };

  return (
    <Dialog>
      <DialogTrigger
        nativeButton={true}
        render={
          <button
            className="flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-semibold transition-colors"
            style={{
              background: "var(--secondary)",
              borderColor: "var(--border)",
              color: "var(--secondary-foreground)",
            }}
          />
        }
      >
        <Settings2 className="h-3.5 w-3.5" /> Manage
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Manage shipment</DialogTitle>
          <p className="font-mono text-xs text-muted-foreground pt-0.5">{shipment.trackingNumber}</p>
        </DialogHeader>

        <div className="-mx-6 divide-y divide-border">
          {/* Status section */}
          <div className="px-6 py-5">
            <p className="mb-3 text-[12px] font-semibold text-foreground">Update status</p>
            <div className="mb-2 flex items-center gap-2">
              <span className="text-[11px] text-muted-foreground">Current:</span>
              <ShipmentStatusBadge status={shipment.status} />
            </div>
            {nextOptions.length === 0 ? (
              <p className="text-xs text-muted-foreground italic">Terminal status — no transitions available</p>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground text-sm shrink-0">→</span>
                <select
                  className={`${SELECT_CLASS} flex-1`}
                  style={selectStyle}
                  value={status}
                  onChange={e => setStatus(e.target.value as ShipmentStatus)}
                >
                  {nextOptions.map(s => (
                    <option key={s} value={s} style={{ background: "var(--input)" }}>
                      {s.replace(/_/g, " ")}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => updateStatus({ variables: { id: shipment.id, status } })}
                  className="btn-teal rounded px-4 py-2 text-sm font-semibold transition-colors shrink-0"
                  style={{ background: "var(--teal-btn)", color: "var(--teal-btn-fg)" }}
                >
                  Apply
                </button>
              </div>
            )}
          </div>

          {/* Carrier section */}
          <div className="px-6 py-5">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[12px] font-semibold text-foreground">
                {shipment.carrier ? "Reassign carrier" : "Assign carrier"}
              </p>
              {shipment.carrier && (
                <span
                  className="rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                  style={{ background: "var(--teal-surface)", color: "var(--teal-surface-fg)" }}
                >
                  {shipment.carrier.name}
                </span>
              )}
            </div>
            <div className="flex gap-2">
              <select
                className={`${SELECT_CLASS} flex-1`}
                style={selectStyle}
                value={carrierId}
                onChange={e => setCarrierId(e.target.value)}
              >
                <option value="" style={{ background: "var(--input)" }}>— No carrier —</option>
                {carriers.filter(c => c.isActive).map(c => (
                  <option key={c.id} value={c.id} style={{ background: "var(--input)" }}>
                    {c.name}
                  </option>
                ))}
              </select>
              <button
                onClick={() => carrierId && assignCarrier({ variables: { id: shipment.id, carrierId } })}
                disabled={!carrierId}
                className="btn-teal rounded px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-40"
                style={{ background: "var(--teal-btn)", color: "var(--teal-btn-fg)" }}
              >
                Assign
              </button>
            </div>
          </div>
        </div>

        <DialogFooter>
          <span className="text-xs text-muted-foreground">Changes take effect immediately</span>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminPage() {
  const { role } = useCurrentUser();
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const size = 20;

  const { data, loading, refetch } = useQuery<{ getAllShipments: Shipment[] }>(
    GET_ALL_SHIPMENTS,
    {
      variables: { page, size },
      fetchPolicy: "network-only",
      skip: role !== UserRole.MANAGER && role !== UserRole.ADMIN,
    }
  );

  const { data: carriersData } = useQuery<{ getAllCarriers: Carrier[] }>(GET_ALL_CARRIERS, {
    skip: role !== UserRole.MANAGER && role !== UserRole.ADMIN,
  });

  const allShipments = data?.getAllShipments ?? [];
  const carriers = carriersData?.getAllCarriers ?? [];

  const filtered = statusFilter === "ALL"
    ? allShipments
    : allShipments.filter(s => s.status === statusFilter);

  const hasMore = allShipments.length === size;

  if (role !== UserRole.MANAGER && role !== UserRole.ADMIN) {
    return (
      <div className="flex flex-col items-center gap-3 py-24 text-center">
        <AlertTriangle className="h-8 w-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Access restricted to managers and administrators</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Admin Panel</h1>
          <p className="text-sm text-muted-foreground">
            {filtered.length} shipment{filtered.length !== 1 ? "s" : ""}
            {statusFilter !== "ALL" ? ` · ${statusFilter.replace(/_/g, " ")}` : ""}
          </p>
        </div>
        <div className="relative">
          <select
            value={statusFilter}
            onChange={e => { setStatusFilter(e.target.value); setPage(0); }}
            className="rounded border px-3 py-1.5 text-sm outline-none transition-colors cursor-pointer"
            style={{ background: "var(--card)", borderColor: "var(--border)", color: "var(--foreground)" }}
          >
            <option value="ALL">All statuses</option>
            {STATUS_OPTIONS.map(s => (
              <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        {loading ? (
          <div className="space-y-0">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="h-12 animate-pulse border-b border-border/50 bg-muted/30 last:border-0" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-sm text-muted-foreground">
            No shipments found
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  {["Tracking #", "Status", "Route", "Shipper", "Carrier", "Date", ""].map(h => (
                    <th key={h || "actions"} className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-muted-foreground last:text-right">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(s => (
                  <tr key={s.id} className="border-b border-border/50 transition-colors last:border-0 hover:bg-muted/30">
                    <td className="px-5 py-3.5">
                      <Link
                        href={`/shipments/${s.id}`}
                        className="font-mono text-[13px] text-[oklch(0.38_0.162_192)] dark:text-[oklch(0.66_0.175_192)] transition-opacity hover:opacity-80"
                      >
                        {s.trackingNumber}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5">
                      <ShipmentStatusBadge status={s.status} />
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">
                      {s.fromAddress.city} → {s.toAddress.city}
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">
                      {s.shipper?.fullName ?? "—"}
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">
                      {s.carrier?.name ?? <span className="italic opacity-60">unassigned</span>}
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">
                      {new Date(s.createdAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                      })}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <ActionsDialog
                        shipment={s}
                        carriers={carriers}
                        onDone={() => refetch()}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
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
    </div>
  );
}
