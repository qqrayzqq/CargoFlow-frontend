"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  Search,
  Truck,
  Users,
  UserCircle,
  Settings2,
  Menu,
  X,
} from "lucide-react";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { UserRole } from "@/types";

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
}

function NavLink({ item, pathname, onClick }: { item: NavItem; pathname: string; onClick?: () => void }) {
  const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      onClick={onClick}
      className={cn(
        "group relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-all duration-200",
        isActive
          ? "bg-[oklch(0.88_0.028_192)] text-[oklch(0.34_0.165_192)] dark:bg-[oklch(0.26_0.095_192)] dark:text-[oklch(0.86_0.205_192)]"
          : "text-[oklch(0.28_0.010_240)] hover:bg-[oklch(0.88_0.010_240)] hover:text-[oklch(0.13_0.010_240)] dark:text-[oklch(0.65_0.038_240)] dark:hover:bg-[oklch(0.22_0.030_240)] dark:hover:text-[oklch(0.92_0.012_240)]"
      )}
    >
      {/* Active dot indicator */}
      <span
        className={cn(
          "absolute right-2.5 h-1.5 w-1.5 rounded-full transition-all duration-200",
          isActive
            ? "scale-100 opacity-100 bg-[oklch(0.42_0.168_192)] dark:bg-[oklch(0.80_0.195_192)]"
            : "scale-0 opacity-0"
        )}
      />
      <Icon
        className={cn(
          "h-[1.0625rem] w-[1.0625rem] shrink-0 transition-all duration-200",
          isActive
            ? "text-[oklch(0.42_0.168_192)] dark:text-[oklch(0.80_0.195_192)]"
            : "text-[oklch(0.42_0.010_240)] group-hover:text-[oklch(0.18_0.010_240)] dark:text-[oklch(0.52_0.030_240)] dark:group-hover:text-[oklch(0.78_0.012_240)]"
        )}
      />
      {item.name}
    </Link>
  );
}

function SidebarContent({ navItems, pathname, onClose }: { navItems: NavItem[]; pathname: string; onClose?: () => void }) {
  const groups = {
    main: navItems.filter(i => ["/dashboard", "/shipments", "/shipments/new", "/tracking"].includes(i.href)),
    manage: navItems.filter(i => ["/admin", "/carriers", "/users"].includes(i.href)),
    account: navItems.filter(i => ["/profile"].includes(i.href)),
  };

  return (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex h-14 items-center px-4">
        <Link
          href="/dashboard"
          onClick={onClose}
          className="flex items-center gap-2.5 text-base font-semibold tracking-tight text-[oklch(0.40_0.168_192)] transition-opacity hover:opacity-75 dark:text-[oklch(0.80_0.195_192)]"
        >
          <Package className="h-[1.125rem] w-[1.125rem]" />
          CargoFlow
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-6">
        {groups.main.length > 0 && (
          <div className="space-y-0.5">
            {groups.main.map(item => (
              <NavLink key={item.href} item={item} pathname={pathname} onClick={onClose} />
            ))}
          </div>
        )}

        {groups.manage.length > 0 && (
          <div className="space-y-0.5">
            <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-[oklch(0.40_0.012_240)] dark:text-[oklch(0.52_0.016_240)]">
              Management
            </p>
            {groups.manage.map(item => (
              <NavLink key={item.href} item={item} pathname={pathname} onClick={onClose} />
            ))}
          </div>
        )}

        {groups.account.length > 0 && (
          <div className="space-y-0.5">
            <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-[oklch(0.40_0.012_240)] dark:text-[oklch(0.52_0.016_240)]">
              Account
            </p>
            {groups.account.map(item => (
              <NavLink key={item.href} item={item} pathname={pathname} onClick={onClose} />
            ))}
          </div>
        )}
      </nav>
    </div>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const { role } = useCurrentUser();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: NavItem[] = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Shipments", href: "/shipments", icon: Package },
    { name: "New Shipment", href: "/shipments/new", icon: PlusCircle },
    { name: "Tracking", href: "/tracking", icon: Search },
  ];

  if (role === UserRole.MANAGER || role === UserRole.ADMIN) {
    navItems.push({ name: "Admin", href: "/admin", icon: Settings2 });
    navItems.push({ name: "Carriers", href: "/carriers", icon: Truck });
  }

  if (role === UserRole.MANAGER || role === UserRole.ADMIN) {
    navItems.push({ name: "Users", href: "/users", icon: Users });
  }

  navItems.push({ name: "Profile", href: "/profile", icon: UserCircle });

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="fixed top-3 left-3 z-50 flex h-8 w-8 items-center justify-center rounded bg-card text-muted-foreground transition-colors hover:text-foreground md:hidden"
        onClick={() => setMobileOpen(o => !o)}
        aria-label="Toggle menu"
      >
        {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </button>

      {/* Desktop sidebar */}
      <aside className="hidden md:flex h-full w-[248px] shrink-0 flex-col border-r border-sidebar-border bg-sidebar">
        <SidebarContent navItems={navItems} pathname={pathname} />
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-50 flex h-full w-[248px] flex-col border-r border-sidebar-border bg-sidebar">
            <SidebarContent
              navItems={navItems}
              pathname={pathname}
              onClose={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      )}
    </>
  );
}
