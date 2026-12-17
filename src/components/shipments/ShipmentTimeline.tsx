import { ShipmentEvent, ShipmentStatus } from "@/types";
import { ShipmentStatusBadge } from "./ShipmentStatusBadge";
import {
  Clock,
  Package,
  Truck,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RotateCcw,
  Milestone,
} from "lucide-react";
import { cn } from "@/lib/utils";

const statusIcon: Record<ShipmentStatus, React.ElementType> = {
  [ShipmentStatus.CREATED]: Clock,
  [ShipmentStatus.PICKED_UP]: Package,
  [ShipmentStatus.IN_TRANSIT]: Truck,
  [ShipmentStatus.AT_HUB]: Milestone,
  [ShipmentStatus.OUT_FOR_DELIVERY]: Truck,
  [ShipmentStatus.DELIVERED]: CheckCircle2,
  [ShipmentStatus.FAILED_ATTEMPT]: AlertTriangle,
  [ShipmentStatus.RETURNED]: RotateCcw,
  [ShipmentStatus.CANCELLED]: XCircle,
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

type TimelineEvent = Pick<ShipmentEvent, "status" | "createdAt"> &
  Partial<Pick<ShipmentEvent, "id" | "location" | "comment">>;

export const ShipmentTimeline = ({ events }: { events: TimelineEvent[] }) => {
  if (!events.length) {
    return (
      <p className="py-4 text-sm text-muted-foreground">No events recorded yet.</p>
    );
  }

  const sorted = [...events].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <ol className="relative space-y-0">
      {sorted.map((event, idx) => {
        const Icon = statusIcon[event.status] ?? Package;
        const isLatest = idx === 0;
        const isLast = idx === sorted.length - 1;

        return (
          <li key={event.id ?? `${event.createdAt}-${event.status}`} className="relative flex gap-4">
            {/* Icon column + connector */}
            <div className="flex flex-col items-center">
              <div
                data-status-icon={event.status}
                className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                style={isLatest ? { boxShadow: "0 0 0 2.5px var(--icon-ring)" } : undefined}
              >
                <Icon className="h-4 w-4" style={{ color: "var(--icon-fg)" }} />
              </div>
              {!isLast && (
                <div
                  className="mt-1 w-px flex-1 min-h-[28px]"
                  style={{ background: "var(--border)" }}
                />
              )}
            </div>

            {/* Content */}
            <div className={cn("pb-6 pt-1 min-w-0 flex-1", isLast && "pb-0")}>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <ShipmentStatusBadge status={event.status} />
                {isLatest && (
                  <span
                    className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-widest"
                    style={{
                      background: "var(--teal-surface)",
                      color: "var(--teal-surface-fg)",
                    }}
                  >
                    Latest
                  </span>
                )}
              </div>

              <time className="font-mono text-xs text-[oklch(0.44_0.014_240)] dark:text-[oklch(0.58_0.014_240)]">
                {formatDate(event.createdAt)}
              </time>

              {event.location && (
                <div className="mt-1.5 flex items-center gap-1.5 text-sm text-[oklch(0.40_0.014_240)] dark:text-[oklch(0.62_0.016_240)]">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[oklch(0.38_0.162_192)] dark:text-[oklch(0.66_0.175_192)]" />
                  <span>{event.location}</span>
                </div>
              )}

              {event.comment && (
                <p
                  className="mt-2 rounded-md px-3 py-2 text-sm text-foreground"
                  style={{ background: "var(--muted)", border: "1px solid var(--border)" }}
                >
                  {event.comment}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
};
