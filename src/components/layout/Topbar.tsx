"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { useRouter, usePathname } from "next/navigation";
import { Moon, Sun, LogOut, User, ChevronDown } from "lucide-react";
import { removeToken } from "@/lib/auth";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import client from "@/lib/apollo-client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const routeTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/shipments": "Shipments",
  "/shipments/new": "New Shipment",
  "/tracking": "Tracking",
  "/admin": "Admin",
  "/carriers": "Carriers",
  "/users": "Users",
  "/profile": "Profile",
};

function getPageTitle(pathname: string): string {
  if (routeTitles[pathname]) return routeTitles[pathname];
  if (pathname.startsWith("/shipments/")) return "Shipment Detail";
  return "CargoFlow";
}

export default function Topbar() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useCurrentUser();

  const handleLogout = async () => {
    removeToken();
    await client.clearStore();
    router.push("/login");
  };

  const initials = user?.fullName
    ? user.fullName.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase()
    : "–";

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-background px-6">
      <span className="text-base font-semibold text-foreground">{getPageTitle(pathname)}</span>

      <div className="flex items-center gap-1">
        {/* Theme toggle — rendered only after mount to avoid SSR/CSR mismatch */}
        {mounted ? (
          <button
            className="relative flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
          >
            <Sun
              className="h-[1.125rem] w-[1.125rem] transition-all duration-300"
              style={{
                opacity: theme === "dark" ? 1 : 0,
                transform: theme === "dark" ? "rotate(0deg) scale(1)" : "rotate(45deg) scale(0.5)",
                position: theme === "dark" ? "relative" : "absolute",
              }}
            />
            <Moon
              className="h-[1.125rem] w-[1.125rem] transition-all duration-300"
              style={{
                opacity: theme === "light" ? 1 : 0,
                transform: theme === "light" ? "rotate(0deg) scale(1)" : "rotate(-45deg) scale(0.5)",
                position: theme === "light" ? "relative" : "absolute",
              }}
            />
          </button>
        ) : (
          <div className="h-9 w-9" />
        )}

        {/* User dropdown — DropdownMenuTrigger renders a <button> by default */}
        <DropdownMenu>
          <DropdownMenuTrigger
            className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground outline-none"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full text-[12px] font-bold" style={{ background: "var(--teal-surface)", color: "var(--teal-surface-fg)" }}>
              {initials}
            </span>
            <span className="hidden max-w-[160px] truncate text-sm font-medium sm:block">
              {user?.fullName ?? "…"}
            </span>
            <ChevronDown className="h-4 w-4 opacity-70" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-52">
            {/* Label must be inside a Group */}
            <DropdownMenuGroup>
              <DropdownMenuLabel>
                <p className="text-sm font-semibold truncate">{user?.fullName}</p>
                <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
              </DropdownMenuLabel>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => router.push("/profile")}>
                <User className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuItem
                onClick={handleLogout}
                variant="destructive"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
