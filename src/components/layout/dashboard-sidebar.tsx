"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Mic,
  FileText,
  Star,
  Settings,
  X,
  LogOut,
  Search,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const workspaceNav = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/new", label: "Capture Studio", icon: Mic },
];

const libraryNav = [
  { href: "/dashboard/transcripts", label: "All Transcripts", icon: FileText },
  { href: "/dashboard/favorites", label: "Favorites", icon: Star },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

interface DashboardShellProps {
  userName: string;
  userEmail: string;
  children: React.ReactNode;
}

export function DashboardShell({
  userName,
  userEmail,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  };

  const renderGroup = (
    label: string,
    items: typeof workspaceNav
  ) => (
    <div className="space-y-1">
      <p className="px-2.5 pb-1 text-[11px] font-medium tracking-wider uppercase text-muted">
        {label}
      </p>
      {items.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-surface-elevated text-foreground"
                : "text-muted hover:text-foreground hover:bg-surface-elevated/60"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </div>
  );

  const navContent = (
    <div className="flex h-full flex-col justify-between p-3.5">
      <div className="space-y-5">
        <div className="flex items-center justify-between px-2 pt-1">
          <BrandLogo href="/dashboard" />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="lg:hidden rounded-md p-1.5 text-muted hover:text-foreground hover:bg-surface-elevated cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <Link
          href="/dashboard/transcripts"
          onClick={() => setMobileOpen(false)}
          className="flex items-center justify-between rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs text-muted hover:text-foreground hover:border-border-strong transition-colors"
        >
          <span className="inline-flex items-center gap-2">
            <Search className="h-3.5 w-3.5" />
            Search transcripts...
          </span>
          <kbd className="rounded border border-border bg-surface-elevated px-1.5 py-0.5 font-mono text-[10px] text-muted">
            /
          </kbd>
        </Link>

        <nav className="space-y-5" aria-label="Dashboard navigation">
          {renderGroup("Workspace", workspaceNav)}
          {renderGroup("Library", libraryNav)}
        </nav>
      </div>

      <div className="border-t border-border pt-3 space-y-1.5">
        <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-md">
          <Avatar name={userName} className="h-7 w-7 text-[11px]" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-foreground truncate">
              {userName}
            </p>
            {userEmail && (
              <p className="text-[11px] text-muted truncate">{userEmail}</p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="w-full flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-muted hover:text-foreground hover:bg-surface-elevated transition-colors cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background">
      <aside className="hidden lg:block w-60 shrink-0 border-r border-border bg-sidebar">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[82vw] bg-sidebar border-r border-border h-full">
            {navContent}
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <DashboardHeader
          userName={userName}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <main className="flex-1">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
