"use client";

import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import { GET_ALL_CARRIERS } from "@/graphql/queries";
import { CREATE_CARRIER, DEACTIVATE_CARRIER, ACTIVATE_CARRIER } from "@/graphql/mutations";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { UserRole, Carrier, CreateCarrierInput } from "@/types";
import { toast } from "react-hot-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Phone, Plus, XCircle, CheckCircle, Truck } from "lucide-react";

const INPUT_CLASS =
  "w-full rounded border border-input bg-input/30 px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors focus:border-[oklch(0.66_0.175_192)] focus:ring-1 focus:ring-[oklch(0.66_0.175_192)]";

export default function CarriersPage() {
  const { role } = useCurrentUser();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newCarrier, setNewCarrier] = useState<CreateCarrierInput>({ name: "", contactPhone: "" });
  const [carrierErrors, setCarrierErrors] = useState<{ name?: string }>({});
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const { data, loading, refetch } = useQuery<{ getAllCarriers: Carrier[] }>(GET_ALL_CARRIERS);

  const [createCarrier, { loading: creating }] = useMutation<
    { createCarrier: Carrier },
    { input: CreateCarrierInput }
  >(CREATE_CARRIER, {
    onCompleted: () => {
      toast.success("Carrier added");
      setIsDialogOpen(false);
      setNewCarrier({ name: "", contactPhone: "" });
      setCarrierErrors({});
      refetch();
    },
    onError: (e) => toast.error(e.message),
  });

  const [deactivateCarrier] = useMutation<{ deactivateCarrier: boolean }, { id: string }>(
    DEACTIVATE_CARRIER,
    {
      onCompleted: () => { toast.success("Carrier deactivated"); setTogglingId(null); refetch(); },
      onError: (e) => { toast.error(e.message); setTogglingId(null); },
    }
  );

  const [activateCarrier] = useMutation<{ activateCarrier: boolean }, { id: string }>(
    ACTIVATE_CARRIER,
    {
      onCompleted: () => { toast.success("Carrier activated"); setTogglingId(null); refetch(); },
      onError: (e) => { toast.error(e.message); setTogglingId(null); },
    }
  );

  const toggleCarrier = (carrier: Carrier) => {
    setTogglingId(carrier.id);
    if (carrier.isActive) {
      deactivateCarrier({ variables: { id: carrier.id } });
    } else {
      activateCarrier({ variables: { id: carrier.id } });
    }
  };

  if (role === UserRole.SHIPPER) {
    return (
      <div className="flex flex-col items-center gap-3 py-24 text-center">
        <Truck className="h-8 w-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Carrier management is available to managers and administrators.</p>
      </div>
    );
  }

  const isAdmin = role === UserRole.ADMIN;
  const carriers: Carrier[] = data?.getAllCarriers ?? [];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-7 w-32 animate-pulse rounded bg-muted" />
            <div className="h-4 w-56 animate-pulse rounded bg-muted" />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Carriers</h1>
          <p className="text-sm text-muted-foreground">Manage logistics partners and transport companies.</p>
        </div>

        {isAdmin && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger
              nativeButton={true}
              render={
                <button
                  className="btn-teal flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-colors"
                  style={{ background: "var(--teal-btn)", color: "var(--teal-btn-fg)" }}
                />
              }
            >
              <Plus className="h-4 w-4" />
              Add Carrier
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add carrier</DialogTitle>
                <p className="text-xs text-muted-foreground">New carrier will be active immediately after adding</p>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-foreground">Name</label>
                  <input
                    className={INPUT_CLASS}
                    value={newCarrier.name}
                    onChange={(e) => {
                      setNewCarrier({ ...newCarrier, name: e.target.value });
                      setCarrierErrors({});
                    }}
                    placeholder="e.g. Swift Logistics"
                    style={{ borderColor: carrierErrors.name ? "oklch(0.58 0.22 27)" : undefined }}
                  />
                  {carrierErrors.name && (
                    <p className="mt-1 text-xs text-[oklch(0.68_0.18_27)]">{carrierErrors.name}</p>
                  )}
                </div>
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-foreground">Phone number</label>
                  <input
                    className={INPUT_CLASS}
                    value={newCarrier.contactPhone}
                    onChange={(e) => setNewCarrier({ ...newCarrier, contactPhone: e.target.value })}
                    placeholder="+1 234 567 890"
                  />
                </div>
              </div>
              <DialogFooter>
                <button
                  onClick={() => {
                    if (!newCarrier.name.trim()) {
                      setCarrierErrors({ name: "Name is required" });
                      return;
                    }
                    if (!/^[A-Za-z0-9\s\-&.,]+$/.test(newCarrier.name)) {
                      setCarrierErrors({ name: "Only Latin letters, digits, and - & . , are allowed" });
                      return;
                    }
                    createCarrier({ variables: { input: newCarrier } });
                  }}
                  disabled={creating}
                  className="btn-teal rounded px-5 py-2 text-sm font-semibold transition-colors disabled:opacity-50"
                  style={{ background: "var(--teal-btn)", color: "var(--teal-btn-fg)" }}
                >
                  {creating ? "Adding…" : "Add carrier"}
                </button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Empty state */}
      {carriers.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-16 text-center">
          <Truck className="mb-3 h-10 w-10 text-muted-foreground/40" />
          <p className="text-sm font-medium text-foreground">No carriers yet</p>
          <p className="mt-1 text-xs text-muted-foreground">Add your first logistics partner above.</p>
        </div>
      )}

      {/* Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {carriers.map((carrier) => {
          const isToggling = togglingId === carrier.id;
          return (
            <div
              key={carrier.id}
              className="flex flex-col rounded-lg border border-border bg-card transition-opacity"
              style={{ opacity: !carrier.isActive ? 0.6 : 1 }}
            >
              {/* Card top */}
              <div className="flex items-start justify-between p-5">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                    style={{
                      background: carrier.isActive
                        ? "var(--teal-surface)"
                        : "var(--muted)",
                    }}
                  >
                    <Truck
                      className="h-5 w-5"
                      style={{
                        color: carrier.isActive
                          ? "var(--teal-surface-fg)"
                          : "oklch(0.45 0.006 240)",
                      }}
                    />
                  </div>
                  <div>
                    <p className="text-[15px] font-semibold leading-tight text-foreground">
                      {carrier.name}
                    </p>
                    <span
                      className="mt-1 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-widest"
                      style={
                        carrier.isActive
                          ? { background: "var(--teal-surface)", color: "var(--teal-surface-fg)" }
                          : { background: "var(--destructive-surface)", color: "var(--destructive-surface-fg)" }
                      }
                    >
                      {carrier.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-center gap-2.5 border-t border-border px-5 py-3.5">
                <Phone className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="text-sm text-foreground">{carrier.contactPhone}</span>
              </div>

              {/* Action */}
              {isAdmin && (
                <div className="border-t border-border px-5 py-3.5">
                  <button
                    disabled={isToggling}
                    onClick={() => toggleCarrier(carrier)}
                    className="flex w-full items-center justify-center gap-2 rounded px-3 py-2 text-sm font-semibold transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-60"
                    style={
                      carrier.isActive
                        ? {
                            background: "var(--destructive-surface)",
                            color: "var(--destructive-surface-fg)",
                            border: "1px solid var(--destructive-surface-border)",
                          }
                        : {
                            background: "var(--teal-surface)",
                            color: "var(--teal-surface-fg)",
                            border: "1px solid var(--teal-surface-border)",
                          }
                    }
                    onMouseEnter={e => {
                      if (isToggling) return;
                      if (carrier.isActive) {
                        e.currentTarget.style.background = "var(--destructive)";
                        e.currentTarget.style.color = "oklch(0.97 0.004 240)";
                        e.currentTarget.style.borderColor = "var(--destructive)";
                      } else {
                        e.currentTarget.style.background = "var(--teal-btn)";
                        e.currentTarget.style.color = "var(--teal-btn-fg)";
                        e.currentTarget.style.borderColor = "var(--teal-btn)";
                      }
                    }}
                    onMouseLeave={e => {
                      if (carrier.isActive) {
                        e.currentTarget.style.background = "var(--destructive-surface)";
                        e.currentTarget.style.color = "var(--destructive-surface-fg)";
                        e.currentTarget.style.borderColor = "var(--destructive-surface-border)";
                      } else {
                        e.currentTarget.style.background = "var(--teal-surface)";
                        e.currentTarget.style.color = "var(--teal-surface-fg)";
                        e.currentTarget.style.borderColor = "var(--teal-surface-border)";
                      }
                    }}
                  >
                    {isToggling ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        {carrier.isActive ? "Deactivating…" : "Activating…"}
                      </>
                    ) : carrier.isActive ? (
                      <>
                        <XCircle className="h-4 w-4" />
                        Deactivate
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4" />
                        Activate
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
