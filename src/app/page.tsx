"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { Package } from "lucide-react";
import Link from "next/link";

export default function RootPage() {
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated()) {
      router.replace("/dashboard");
    } else {
      router.replace("/tracking");
    }
  }, [router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background p-4 text-center">
      <div className="flex flex-col items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[oklch(0.22_0.038_192)]">
          <Package className="h-6 w-6 text-[oklch(0.38_0.162_192)] dark:text-[oklch(0.66_0.175_192)]" />
        </div>
        <h1 className="text-2xl font-bold text-foreground">CargoFlow</h1>
        <p className="max-w-xs text-sm text-muted-foreground">
          B2B logistics platform for e-commerce operations teams
        </p>
      </div>

      <div className="flex gap-3">
        <Link
          href="/login"
          className="rounded border border-border px-5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          Sign in
        </Link>
        <Link
          href="/register"
          className="btn-teal rounded px-5 py-2 text-sm font-semibold transition-colors"
          style={{ background: "var(--teal-btn)", color: "var(--teal-btn-fg)" }}
        >
          Get started
        </Link>
      </div>

      <Link
        href="/tracking"
        className="text-sm text-[oklch(0.38_0.162_192)] dark:text-[oklch(0.66_0.175_192)] transition-opacity hover:opacity-80"
      >
        Track a shipment →
      </Link>
    </div>
  );
}
