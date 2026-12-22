"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { AnimatePresence, motion } from "motion/react";
import {
  BookOpen,
  Mic,
  FileText,
  Star,
  Settings,
  X,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { PageTransition } from "@/components/ui/page-transition";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  showCount?: boolean;
}

const primaryNav: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: BookOpen },
  { href: "/dashboard/new", label: "New Recording", icon: Mic },
  {
    href: "/dashboard/transcripts",
    label: "My Transcripts",
    icon: FileText,
    showCount: true,
  },
  { href: "/dashboard/favorites", label: "Favorites", icon: Star },
];

const secondaryNav: NavItem[] = [
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

interface DashboardShellProps {
  userName: string;
  userEmail: string;
  transcriptCount?: number;
  children: React.ReactNode;
}

export function DashboardShell({
  userName,
  userEmail,
  transcriptCount = 0,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [collapsed, setCollapsed] = React.useState(false);

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  };

  // Close mobile drawer on Escape
  React.useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const renderLink = (item: NavItem, isMobileDrawer: boolean) => {
    const Icon = item.icon;
    const active = isActive(item.href);
    const pillLayoutId = isMobileDrawer
      ? "sidebar-active-pill-mobile"
      : "sidebar-active-pill-desktop";

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => setMobileOpen(false)}
        title={collapsed && !isMobileDrawer ? item.label : undefined}
        className={cn(
          "pressable relative flex items-center justify-between gap-2.5 rounded-sm px-2.5 py-2 text-[13px] font-medium transition-colors duration-200",
          active
            ? "text-[#F7F1E6]"
            : "text-muted hover:text-foreground hover:bg-antique-cream/80",
          collapsed && !isMobileDrawer && "md:justify-center md:px-2"
        )}
      >
        {active && (
          <motion.span
            layoutId={pillLayoutId}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            className="absolute inset-0 rounded-sm bg-vintage-burgundy"
            aria-hidden="true"
          />
        )}

        <span className="relative z-10 flex items-center gap-2.5 min-w-0">
          <Icon className="h-4 w-4 shrink-0 transition-transform duration-150" />
          <span
            className={cn(
              "truncate whitespace-nowrap transition-opacity duration-200",
              collapsed && !isMobileDrawer && "md:hidden"
            )}
          >
            {item.label}
          </span>
        </span>
        {item.showCount && (
          <span
            className={cn(
              "relative z-10 inline-flex items-center justify-center rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums border transition-colors duration-200",
              active
                ? "bg-[#F7F1E6]/20 text-[#F7F1E6] border-[#F7F1E6]/30"
                : "bg-antique-cream text-foreground border-faded-tan",
              collapsed && !isMobileDrawer && "md:hidden"
            )}
          >
            {transcriptCount}
          </span>
        )}
      </Link>
    );
  };

  const navContent = (isMobileDrawer = false) => (
    <div className="flex h-full flex-col justify-between p-4 gap-6">
      <div className="flex flex-col gap-4">
        {/* Sidebar index header + collapse toggle */}
        <div
          className={cn(
            "flex items-center justify-between gap-2 pb-3 border-b border-faded-tan",
            collapsed && !isMobileDrawer && "md:justify-center"
          )}
        >
          <span
            className={cn(
              "text-[11px] font-semibold uppercase tracking-[0.14em] text-muted whitespace-nowrap transition-opacity duration-200",
              collapsed && !isMobileDrawer && "md:hidden"
            )}
          >
            Index · Vol. IV
          </span>
          {isMobileDrawer ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close index drawer"
              className="pressable rounded-sm p-1 text-muted hover:text-foreground hover:bg-antique-cream cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={collapsed ? "Expand index sidebar" : "Collapse index sidebar"}
              className="pressable hidden md:inline-flex items-center justify-center w-7 h-7 rounded-sm text-muted hover:text-foreground hover:bg-antique-cream cursor-pointer"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Primary index navigation */}
        <nav className="flex flex-col gap-1" aria-label="Journal sections">
          {primaryNav.map((item) => renderLink(item, isMobileDrawer))}
        </nav>

        {/* Ornamental divider */}
        <div className="flex items-center gap-2 py-0.5">
          <div className="h-px flex-1 bg-faded-tan" />
          <span className="font-display text-xs text-muted" aria-hidden="true">
            ✦
          </span>
          <div className="h-px flex-1 bg-faded-tan" />
        </div>

        {/* Secondary navigation */}
        <nav className="flex flex-col gap-1" aria-label="Preferences">
          {secondaryNav.map((item) => renderLink(item, isMobileDrawer))}
        </nav>
      </div>

      {/* Bottom writer profile & colophon */}
      <div className="space-y-3 pt-3 border-t border-faded-tan">
        <div
          className={cn(
            "flex items-center gap-2.5",
            collapsed && !isMobileDrawer && "md:justify-center"
          )}
        >
          <Avatar name={userName} className="h-7 w-7 text-[11px] shrink-0" />
          <div
            className={cn(
              "min-w-0 flex-1 transition-opacity duration-200",
              collapsed && !isMobileDrawer && "md:hidden"
            )}
          >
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
          title={collapsed && !isMobileDrawer ? "Sign Out" : undefined}
          className={cn(
            "pressable w-full flex items-center gap-2.5 rounded-sm px-2.5 py-1.5 text-xs font-medium text-muted hover:text-foreground hover:bg-antique-cream cursor-pointer",
            collapsed && !isMobileDrawer && "md:justify-center md:px-2"
          )}
        >
          <LogOut className="h-3.5 w-3.5 shrink-0" />
          <span className={cn(collapsed && !isMobileDrawer && "md:hidden")}>
            Sign Out
          </span>
        </button>

        <div
          className={cn(
            "pt-2 border-t border-faded-tan/70 transition-opacity duration-200",
            collapsed && !isMobileDrawer && "md:hidden"
          )}
        >
          <p className="font-display italic text-sm text-foreground leading-snug">
            “Speak naturally. Let the ink remember.”
          </p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted mt-1">
            VoxNote Folio
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col desk-surface">
      {/* Floating Dynamic Island Top Navigation */}
      <DashboardHeader
        userName={userName}
        onOpenMobileMenu={() => setMobileOpen(true)}
      />

      {/* Body: Collapsible Book-Index Sidebar + Main Writing Desk */}
      <div className="flex-1 flex relative max-w-[1440px] w-full mx-auto px-4 sm:px-6 pt-5 sm:pt-6 pb-20 gap-6 items-start">
        {/* Desktop Collapsible Book-Index Sidebar */}
        <aside
          aria-label="Notebook index"
          className={cn(
            "hidden md:block shrink-0 sticky top-24 self-start min-h-[calc(100vh-7.5rem)] rounded-sm border border-faded-tan bg-ivory shadow-[0_6px_20px_-6px_rgba(53,41,31,0.10)] transition-[width] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] overflow-hidden",
            collapsed ? "w-[68px]" : "w-60"
          )}
        >
          {navContent(false)}
        </aside>

        {/* Mobile Slide-Out Drawer with Smooth Backdrop & Slide */}
        <AnimatePresence>
          {mobileOpen && (
            <div className="fixed inset-0 z-50 md:hidden flex">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="fixed inset-0 bg-[#35291F]/45"
                onClick={() => setMobileOpen(false)}
                aria-hidden="true"
              />
              <motion.aside
                aria-label="Notebook index"
                initial={{ x: "-100%", opacity: 0.85 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: "-100%", opacity: 0.85 }}
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 w-64 max-w-[82vw] bg-ivory border-r border-faded-tan h-full shadow-xl will-change-transform"
              >
                {navContent(true)}
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        {/* Main Editorial Content Area with Page Transition */}
        <main className="flex-1 min-w-0">
          <PageTransition className="mx-auto max-w-4xl">
            {children}
          </PageTransition>
        </main>
      </div>
    </div>
  );
}
