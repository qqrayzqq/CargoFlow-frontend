"use client";

import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import { GET_ALL_USERS, GET_SHIPMENTS_BY_SHIPPER } from "@/graphql/queries";
import { DEACTIVATE_USER } from "@/graphql/mutations";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { UserRole, User, Shipment } from "@/types";
import { ShipmentStatusBadge } from "@/components/shipments/ShipmentStatusBadge";
import { toast } from "react-hot-toast";
import Link from "next/link";
import { UserX, UserCheck, AlertTriangle, Package, ExternalLink } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

// ── User shipments dialog ─────────────────────────────────────────────────────

function UserShipmentsDialog({ user }: { user: User }) {
  const { data, loading } = useQuery<{ getShipmentsByShipperId: Shipment[] }>(
    GET_SHIPMENTS_BY_SHIPPER,
    { variables: { shipperId: user.id } }
  );

  const shipments = data?.getShipmentsByShipperId ?? [];

  return (
    <Dialog>
      <DialogTrigger
        nativeButton={true}
        render={
          <button
            className="inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-semibold transition-colors"
            style={{
              background: "transparent",
              borderColor: "var(--border)",
              color: "var(--muted-foreground)",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = "var(--teal-surface)";
              e.currentTarget.style.borderColor = "var(--teal-surface-border)";
              e.currentTarget.style.color = "var(--teal-surface-fg)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.borderColor = "var(--border)";
              e.currentTarget.style.color = "var(--muted-foreground)";
            }}
          />
        }
      >
        <Package className="h-3.5 w-3.5" /> Shipments
      </DialogTrigger>

      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>{user.fullName}</DialogTitle>
          <p className="text-xs text-muted-foreground">{user.email} · @{user.username}</p>
        </DialogHeader>

        {loading ? (
          <div className="space-y-2 py-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-10 animate-pulse rounded bg-muted" />
            ))}
          </div>
        ) : shipments.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-10 text-center">
            <Package className="h-8 w-8 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">No shipments yet</p>
          </div>
        ) : (
          <div className="-mx-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  {["Tracking #", "Status", "Route", "Carrier", "Date", ""].map(h => (
                    <th
                      key={h || "link"}
                      className="px-5 py-2.5 text-left text-[11px] font-semibold uppercase tracking-widest text-muted-foreground last:w-8"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shipments.map(s => (
                  <tr
                    key={s.id}
                    className="border-b border-border/50 transition-colors last:border-0 hover:bg-muted/30"
                  >
                    <td className="px-5 py-3">
                      <span className="font-mono text-[13px] text-foreground">
                        {s.trackingNumber}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <ShipmentStatusBadge status={s.status} />
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {s.fromAddress.city} → {s.toAddress.city}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {s.carrier?.name ?? <span className="italic opacity-60">unassigned</span>}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {new Date(s.createdAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-5 py-3">
                      <Link
                        href={`/shipments/${s.id}`}
                        className="flex items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="px-5 py-2 text-right text-xs text-muted-foreground">
              {shipments.length} shipment{shipments.length !== 1 ? "s" : ""}
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

const ROLE_COLORS: Record<string, { bg: string; color: string }> = {
  ADMIN:   { bg: "var(--destructive-surface)", color: "var(--destructive-surface-fg)" },
  MANAGER: { bg: "var(--teal-surface)",        color: "var(--teal-surface-fg)" },
  SHIPPER: { bg: "var(--muted)",               color: "var(--muted-foreground)" },
};

export default function UsersPage() {
  const { role } = useCurrentUser();

  const isAdmin = role === UserRole.ADMIN;
  const isAdminOrManager = isAdmin || role === UserRole.MANAGER;

  const { data, loading, refetch } = useQuery<{ getAllUsers: User[] }>(GET_ALL_USERS, {
    skip: !isAdminOrManager,
  });

  const [deactivateUser] = useMutation<{ deactivateUser: boolean }, { id: string }>(DEACTIVATE_USER, {
    onError: e => toast.error(e.message),
  });

  if (!isAdminOrManager) {
    return (
      <div className="flex flex-col items-center gap-3 py-24 text-center">
        <AlertTriangle className="h-8 w-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Access restricted to managers and administrators</p>
      </div>
    );
  }

  const users: User[] = data?.getAllUsers ?? [];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Users</h1>
        <p className="text-sm text-muted-foreground">
          {users.length} user{users.length !== 1 ? "s" : ""} in the system
        </p>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        {loading ? (
          <div className="space-y-0">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-12 animate-pulse border-b border-border/50 bg-muted/30 last:border-0" />
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="py-16 text-center text-sm text-muted-foreground">No users found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  {["Full name", "Email", "Username", "Role", "Status", ""].map(h => (
                    <th
                      key={h || "actions"}
                      className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-muted-foreground last:text-right"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u => {
                  const roleStyle = ROLE_COLORS[u.role] ?? ROLE_COLORS.SHIPPER;
                  return (
                    <tr
                      key={u.id}
                      className="border-b border-border/50 transition-colors last:border-0 hover:bg-muted/30"
                      style={{ opacity: u.isActive ? 1 : 0.55 }}
                    >
                      <td className="px-5 py-3.5 font-medium text-foreground">{u.fullName}</td>
                      <td className="px-5 py-3.5 text-muted-foreground">{u.email}</td>
                      <td className="px-5 py-3.5 font-mono text-[13px] text-muted-foreground">@{u.username}</td>
                      <td className="px-5 py-3.5">
                        <span
                          className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-widest"
                          style={{ background: roleStyle.bg, color: roleStyle.color }}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-widest"
                          style={
                            u.isActive
                              ? { background: "oklch(0.88 0.085 145)", color: "oklch(0.28 0.130 145)" }
                              : { background: "var(--muted)", color: "var(--muted-foreground)" }
                          }
                        >
                          {u.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <UserShipmentsDialog user={u} />
                          {isAdmin && (
                            <button
                              onClick={() => {
                                const wasActive = u.isActive;
                                deactivateUser({
                                  variables: { id: u.id },
                                  onCompleted: () => {
                                    toast.success(wasActive ? "User deactivated" : "User activated");
                                    refetch();
                                  },
                                });
                              }}
                              className="inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-semibold transition-all duration-150"
                              style={{
                                background: "transparent",
                                borderColor: "var(--border)",
                                color: "var(--muted-foreground)",
                              }}
                              onMouseEnter={e => {
                                if (u.isActive) {
                                  e.currentTarget.style.background = "var(--destructive-surface)";
                                  e.currentTarget.style.borderColor = "var(--destructive-surface-border)";
                                  e.currentTarget.style.color = "var(--destructive-surface-fg)";
                                } else {
                                  e.currentTarget.style.background = "var(--teal-surface)";
                                  e.currentTarget.style.borderColor = "var(--teal-surface-border)";
                                  e.currentTarget.style.color = "var(--teal-surface-fg)";
                                }
                              }}
                              onMouseLeave={e => {
                                e.currentTarget.style.background = "transparent";
                                e.currentTarget.style.borderColor = "var(--border)";
                                e.currentTarget.style.color = "var(--muted-foreground)";
                              }}
                            >
                              {u.isActive ? (
                                <><UserX className="h-3.5 w-3.5" /> Deactivate</>
                              ) : (
                                <><UserCheck className="h-3.5 w-3.5" /> Activate</>
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
