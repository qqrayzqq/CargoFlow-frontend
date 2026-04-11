"use client";

import { ShipmentStatus } from "@/types";
import { cn } from "@/lib/utils";

const STATUS_LABELS: Record<ShipmentStatus, string> = {
  [ShipmentStatus.CREATED]: "Created",
  [ShipmentStatus.PICKED_UP]: "Picked Up",
  [ShipmentStatus.IN_TRANSIT]: "In Transit",
  [ShipmentStatus.AT_HUB]: "At Hub",
  [ShipmentStatus.OUT_FOR_DELIVERY]: "Out for Delivery",
  [ShipmentStatus.DELIVERED]: "Delivered",
  [ShipmentStatus.FAILED_ATTEMPT]: "Failed Attempt",
  [ShipmentStatus.RETURNED]: "Returned",
  [ShipmentStatus.CANCELLED]: "Cancelled",
};

export type StatusStyle = { bg: string; color: string; border: string; icon: string };

export const STATUS_STYLES: Record<ShipmentStatus, StatusStyle> = {
  [ShipmentStatus.CREATED]:          { bg: "oklch(0.20 0.010 240)",  color: "oklch(0.68 0.016 240)",  border: "oklch(0.32 0.014 240)",  icon: "oklch(0.62 0.014 240)"  },
  [ShipmentStatus.PICKED_UP]:        { bg: "oklch(0.22 0.072 192)",  color: "oklch(0.82 0.200 192)",  border: "oklch(0.38 0.115 192)",  icon: "oklch(0.75 0.185 192)"  },
  [ShipmentStatus.IN_TRANSIT]:       { bg: "oklch(0.22 0.065 230)",  color: "oklch(0.78 0.185 230)",  border: "oklch(0.38 0.105 230)",  icon: "oklch(0.72 0.175 230)"  },
  [ShipmentStatus.AT_HUB]:           { bg: "oklch(0.22 0.065 285)",  color: "oklch(0.78 0.195 285)",  border: "oklch(0.38 0.115 285)",  icon: "oklch(0.72 0.185 285)"  },
  [ShipmentStatus.OUT_FOR_DELIVERY]: { bg: "oklch(0.24 0.065 68)",   color: "oklch(0.85 0.190 72)",   border: "oklch(0.42 0.120 68)",   icon: "oklch(0.78 0.180 72)"   },
  [ShipmentStatus.DELIVERED]:        { bg: "oklch(0.22 0.065 148)",  color: "oklch(0.78 0.185 148)",  border: "oklch(0.38 0.105 148)",  icon: "oklch(0.72 0.175 148)"  },
  [ShipmentStatus.FAILED_ATTEMPT]:   { bg: "oklch(0.22 0.058 22)",   color: "oklch(0.80 0.220 22)",   border: "oklch(0.38 0.105 22)",   icon: "oklch(0.74 0.210 22)"   },
  [ShipmentStatus.RETURNED]:         { bg: "oklch(0.22 0.058 48)",   color: "oklch(0.82 0.190 48)",   border: "oklch(0.38 0.105 48)",   icon: "oklch(0.76 0.180 48)"   },
  [ShipmentStatus.CANCELLED]:        { bg: "oklch(0.20 0.048 22)",   color: "oklch(0.68 0.165 22)",   border: "oklch(0.34 0.090 22)",   icon: "oklch(0.62 0.155 22)"   },
};

interface ShipmentStatusBadgeProps {
  status: ShipmentStatus;
  className?: string;
}

export const ShipmentStatusBadge = ({ status, className }: ShipmentStatusBadgeProps) => {
  const s = STATUS_STYLES[status];
  return (
    <span
      data-status={status}
      className={cn(
        "inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold tracking-wide",
        className
      )}
      style={{
        background: s.bg,
        color: s.color,
        border: `1px solid ${s.border}`,
      }}
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  );
};
