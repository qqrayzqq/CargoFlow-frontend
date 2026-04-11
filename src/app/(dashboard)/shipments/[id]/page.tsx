"use client";

import { use, useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import {
  GET_SHIPMENT_BY_ID,
  GET_SHIPMENT_PRICE,
  GET_ALL_CARRIERS,
} from "@/graphql/queries";
import {
  UPDATE_SHIPMENT_STATUS,
  ASSIGN_CARRIER,
  ADD_SHIPMENT_EVENT,
  CANCEL_SHIPMENT,
} from "@/graphql/mutations";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import {
  UserRole,
  ShipmentStatus,
  Carrier,
  Shipment,
  ShipmentEvent,
  Parcel,
} from "@/types";
import { toast } from "react-hot-toast";
import { ShipmentStatusBadge } from "@/components/shipments/ShipmentStatusBadge";
import { ShipmentTimeline } from "@/components/shipments/ShipmentTimeline";
import {
  AlertTriangle,
  MapPin,
  Package,
  Truck,
  User,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";

// ── helpers ──────────────────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="px-5 py-3 border-b border-border">
        <h3 className="text-[13px] font-semibold uppercase tracking-widest text-muted-foreground">{title}</h3>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

const SELECT_CLASS =
  "w-full rounded border px-3 py-2 text-sm outline-none transition-colors focus:ring-1 focus:ring-[oklch(0.42_0.168_192)] dark:focus:ring-[oklch(0.66_0.175_192)]";

const SELECT_STYLE = {
  background: "var(--input)",
  borderColor: "var(--border)",
  color: "var(--foreground)",
};

const INPUT_CLASS =
  "w-full rounded border border-input bg-input/30 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors focus:border-[oklch(0.66_0.175_192)] focus:ring-1 focus:ring-[oklch(0.66_0.175_192)]";

const STATUS_OPTIONS = Object.values(ShipmentStatus);

const VALID_TRANSITIONS: Partial<Record<ShipmentStatus, ShipmentStatus[]>> = {
  [ShipmentStatus.CREATED]:           [ShipmentStatus.PICKED_UP, ShipmentStatus.CANCELLED],
  [ShipmentStatus.PICKED_UP]:         [ShipmentStatus.IN_TRANSIT, ShipmentStatus.CANCELLED],
  [ShipmentStatus.IN_TRANSIT]:        [ShipmentStatus.AT_HUB, ShipmentStatus.CANCELLED],
  [ShipmentStatus.AT_HUB]:            [ShipmentStatus.OUT_FOR_DELIVERY, ShipmentStatus.CANCELLED],
  [ShipmentStatus.OUT_FOR_DELIVERY]:  [ShipmentStatus.DELIVERED, ShipmentStatus.FAILED_ATTEMPT, ShipmentStatus.CANCELLED],
  [ShipmentStatus.FAILED_ATTEMPT]:    [ShipmentStatus.OUT_FOR_DELIVERY, ShipmentStatus.RETURNED, ShipmentStatus.CANCELLED],
};

// ── page ─────────────────────────────────────────────────────────────────────

export default function ShipmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { role, user } = useCurrentUser();

  const [newEvent, setNewEvent] = useState({
    status: "" as ShipmentStatus,
    location: "",
    comment: "",
  });
  const [selectedCarrier, setSelectedCarrier] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<ShipmentStatus>(ShipmentStatus.IN_TRANSIT);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const { data, loading, refetch } = useQuery<{ getShipmentById: Shipment }, { id: string }>(
    GET_SHIPMENT_BY_ID,
    { variables: { id } }
  );
  const { data: priceData } = useQuery<{ shipmentPrice: number }, { id: string }>(
    GET_SHIPMENT_PRICE,
    { variables: { id } }
  );
  const { data: carriersData } = useQuery<{ getAllCarriers: Carrier[] }>(GET_ALL_CARRIERS, {
    skip: role === UserRole.SHIPPER,
  });

  const [updateStatus] = useMutation(UPDATE_SHIPMENT_STATUS, {
    onCompleted: () => { toast.success("Status updated"); refetch(); },
    onError: e => toast.error(e.message),
  });
  const [assignCarrier] = useMutation(ASSIGN_CARRIER, {
    onCompleted: () => { toast.success("Carrier assigned"); refetch(); },
    onError: e => toast.error(e.message),
  });
  const [addEvent] = useMutation(ADD_SHIPMENT_EVENT, {
    onCompleted: () => { toast.success("Event added"); refetch(); },
    onError: e => toast.error(e.message),
  });
  const [cancelShipment, { loading: cancelling }] = useMutation(CANCEL_SHIPMENT, {
    onCompleted: () => { toast.success("Shipment cancelled"); refetch(); },
    onError: e => toast.error(e.message),
  });

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-32 animate-pulse rounded-lg bg-muted" />
        ))}
      </div>
    );
  }

  if (!data?.getShipmentById) {
    return (
      <div className="flex flex-col items-center gap-3 py-24 text-center">
        <Package className="h-8 w-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Shipment not found</p>
      </div>
    );
  }

  const shipment = data.getShipmentById;
  const isAdminOrManager = role === UserRole.MANAGER || role === UserRole.ADMIN;
  const isOwner = user?.id === shipment.shipper?.id;
  const canCancel =
    shipment.status === ShipmentStatus.CREATED && (isOwner || role === UserRole.ADMIN);
  const nextStatusOptions = VALID_TRANSITIONS[shipment.status] ?? [];
  const effectiveStatus = nextStatusOptions.includes(selectedStatus) ? selectedStatus : nextStatusOptions[0];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-foreground">
              #{shipment.trackingNumber}
            </h1>
            <ShipmentStatusBadge status={shipment.status} />
          </div>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Created{" "}
            {new Date(shipment.createdAt).toLocaleString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>

        {canCancel && (
          confirmCancel ? (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Cancel this shipment?</span>
              <button
                onClick={() => { cancelShipment({ variables: { id } }); setConfirmCancel(false); }}
                disabled={cancelling}
                className="rounded border border-[oklch(0.40_0.14_27)] bg-[oklch(0.20_0.048_27)] px-3 py-1.5 text-sm font-medium text-[oklch(0.78_0.21_27)] transition-colors hover:bg-[oklch(0.26_0.060_27)] disabled:opacity-50"
              >
                {cancelling ? "Cancelling…" : "Yes, cancel it"}
              </button>
              <button
                onClick={() => setConfirmCancel(false)}
                className="rounded border border-border px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                Keep it
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmCancel(true)}
              className="flex items-center gap-1.5 rounded border border-[oklch(0.40_0.14_27)] px-3 py-1.5 text-sm font-medium text-[oklch(0.68_0.18_27)] transition-colors hover:bg-[oklch(0.20_0.08_27)] disabled:opacity-50"
            >
              <X className="h-4 w-4" />
              Cancel shipment
            </button>
          )
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Left column */}
        <div className="space-y-5 lg:col-span-2">
          {/* Route */}
          <Section title="Route">
            <div className="grid grid-cols-2 gap-8">
              <div>
                <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5" /> Origin
                </div>
                <p className="font-semibold text-foreground">
                  {shipment.fromAddress.city}, {shipment.fromAddress.country}
                </p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {shipment.fromAddress.street} {shipment.fromAddress.buildingNumber}
                </p>
                <p className="text-sm text-muted-foreground">{shipment.fromAddress.zip}</p>
              </div>
              <div>
                <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5" /> Destination
                </div>
                <p className="font-semibold text-foreground">
                  {shipment.toAddress.city}, {shipment.toAddress.country}
                </p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {shipment.toAddress.street} {shipment.toAddress.buildingNumber}
                </p>
                <p className="text-sm text-muted-foreground">{shipment.toAddress.zip}</p>
              </div>
            </div>
          </Section>

          {/* Parcels */}
          <Section title="Parcels">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    {["Weight", "Dimensions", "Type", "Description"].map(h => (
                      <th key={h} className="pb-2 pr-4 text-left text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {shipment.parcels?.map((p: Parcel) => (
                    <tr key={p.id} className="border-b border-border/40 last:border-0">
                      <td className="py-2.5 pr-4 font-medium tabular-nums">{p.weight} kg</td>
                      <td className="py-2.5 pr-4 font-mono text-[13px] text-muted-foreground">
                        {p.width}×{p.height}×{p.length} cm
                      </td>
                      <td className="py-2.5 pr-4">
                        {p.isFragile ? (
                          <span className="inline-flex items-center gap-1 text-xs text-[oklch(0.76_0.14_75)]">
                            <AlertTriangle className="h-3.5 w-3.5" /> Fragile
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">Standard</span>
                        )}
                      </td>
                      <td className="py-2.5 text-muted-foreground">{p.description || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {priceData?.shipmentPrice !== undefined && (
              <div className="mt-4 flex justify-end">
                <span className="text-sm font-semibold text-foreground">
                  Estimated price:{" "}
                  <span className="font-bold text-[oklch(0.38_0.162_192)] dark:text-[oklch(0.66_0.175_192)]">
                    ${priceData.shipmentPrice.toFixed(2)}
                  </span>
                </span>
              </div>
            )}
          </Section>

          {/* Timeline */}
          <Section title="Status Timeline">
            <div className="flex items-center justify-between mb-4">
              <span />
              {isAdminOrManager && (
                <Dialog>
                  <DialogTrigger nativeButton={true} render={
                    <button className="rounded border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
                      Add event
                    </button>
                  } />
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add event</DialogTitle>
                      <p className="text-xs text-muted-foreground">Record a status change with optional location and note</p>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div>
                        <label className="mb-1.5 block text-[13px] font-medium text-foreground">Status</label>
                        <select
                          className={SELECT_CLASS}
                          style={SELECT_STYLE}
                          value={newEvent.status || (VALID_TRANSITIONS[shipment.status] ?? STATUS_OPTIONS)[0]}
                          onChange={e => setNewEvent(p => ({ ...p, status: e.target.value as ShipmentStatus }))}
                        >
                          {(VALID_TRANSITIONS[shipment.status] ?? STATUS_OPTIONS).map(s => (
                            <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1.5 block text-[13px] font-medium text-foreground">Location</label>
                        <input
                          className={INPUT_CLASS}
                          value={newEvent.location}
                          onChange={e => setNewEvent(p => ({ ...p, location: e.target.value }))}
                          placeholder="City or hub name"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-[13px] font-medium text-foreground">Comment</label>
                        <input
                          className={INPUT_CLASS}
                          value={newEvent.comment}
                          onChange={e => setNewEvent(p => ({ ...p, comment: e.target.value }))}
                          placeholder="Optional note"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <button
                        onClick={() => {
                          const status = newEvent.status || (VALID_TRANSITIONS[shipment.status] ?? STATUS_OPTIONS)[0];
                          addEvent({ variables: { shipmentId: id, status, location: newEvent.location || undefined, comment: newEvent.comment || undefined } });
                        }}
                        className="btn-teal rounded px-4 py-2 text-sm font-semibold transition-colors"
                        style={{ background: "var(--teal-btn)", color: "var(--teal-btn-fg)" }}
                      >
                        Add event
                      </button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              )}
            </div>
            <ShipmentTimeline events={shipment.events as ShipmentEvent[] ?? []} />
          </Section>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Carrier */}
          <Section title="Carrier">
            {shipment.carrier ? (
              <div className="space-y-1">
                <p className="flex items-center gap-2 font-semibold text-foreground">
                  <Truck className="h-4 w-4 text-muted-foreground" />
                  {shipment.carrier.name}
                </p>
                <p className="text-sm text-muted-foreground">{shipment.carrier.contactPhone}</p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No carrier assigned</p>
            )}

            {isAdminOrManager && (
              <Dialog>
                <DialogTrigger nativeButton={true} render={
                  <button className="mt-4 w-full rounded border border-border py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
                    {shipment.carrier ? "Reassign carrier" : "Assign carrier"}
                  </button>
                } />
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Assign carrier</DialogTitle>
                    <p className="text-xs text-muted-foreground">
                      {shipment.carrier ? `Currently: ${shipment.carrier.name}` : "No carrier assigned yet"}
                    </p>
                  </DialogHeader>
                  <div className="py-4">
                    <label className="mb-1.5 block text-[13px] font-medium text-foreground">Select carrier</label>
                    <select
                      className={SELECT_CLASS}
                      style={SELECT_STYLE}
                      value={selectedCarrier}
                      onChange={e => setSelectedCarrier(e.target.value)}
                    >
                      <option value="">Choose…</option>
                      {carriersData?.getAllCarriers?.filter((c: Carrier) => c.isActive).map((c: Carrier) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <DialogFooter>
                    <button
                      onClick={() => selectedCarrier && assignCarrier({ variables: { id, carrierId: selectedCarrier } })}
                      disabled={!selectedCarrier}
                      className="btn-teal rounded px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-50"
                      style={{ background: "var(--teal-btn)", color: "var(--teal-btn-fg)" }}
                    >
                      Confirm
                    </button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}

            {isAdminOrManager && (
              <div className="mt-3 space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Update status
                </p>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-muted-foreground shrink-0">Current:</span>
                  <ShipmentStatusBadge status={shipment.status} />
                </div>
                <div className="flex items-center gap-2">
                  {nextStatusOptions.length === 0 ? (
                    <p className="text-xs text-muted-foreground italic">Terminal status — no transitions available</p>
                  ) : (
                    <>
                      <span className="text-muted-foreground text-sm shrink-0">→</span>
                      <select
                        className={`${SELECT_CLASS} flex-1`}
                        style={SELECT_STYLE}
                        value={effectiveStatus}
                        onChange={e => setSelectedStatus(e.target.value as ShipmentStatus)}
                      >
                        {nextStatusOptions.map(s => (
                          <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => updateStatus({ variables: { id, status: effectiveStatus } })}
                        className="btn-teal rounded px-3 py-2 text-sm font-medium transition-colors shrink-0"
                        style={{ background: "var(--teal-btn)", color: "var(--teal-btn-fg)" }}
                      >
                        Set
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </Section>

          {/* Shipper */}
          <Section title="Shipper">
            <p className="flex items-center gap-2 font-semibold text-foreground">
              <User className="h-4 w-4 text-muted-foreground" />
              {shipment.shipper?.fullName ?? "—"}
            </p>
            <p className="mt-0.5 text-sm text-muted-foreground">{shipment.shipper?.email ?? "—"}</p>
          </Section>
        </div>
      </div>
    </div>
  );
}
