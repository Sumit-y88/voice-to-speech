"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Menu, SlidersHorizontal } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface DashboardHeaderProps {
  userName: string;
  onOpenMobileMenu: () => void;
}

const navLinks = [
  { href: "/dashboard", label: "Desk", exact: true },
  { href: "/dashboard/transcripts", label: "Manuscripts", exact: false },
  { href: "/dashboard/favorites", label: "Favorites", exact: false },
];

export function DashboardHeader({
  userName,
  onOpenMobileMenu,
}: DashboardHeaderProps) {
  const pathname = usePathname();

  const isActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-4 z-40 px-4 sm:px-6 pointer-events-none">
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto dynamic-island mx-auto flex max-w-2xl items-center justify-between gap-3 rounded-full px-3 sm:px-4 py-2"
      >
        {/* Left: Mobile Drawer Trigger + Brand Emblem */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open notebook index"
            className="pressable md:hidden inline-flex items-center justify-center w-8 h-8 rounded-full text-[#F7F1E6] hover:bg-[#897966]/25 cursor-pointer shrink-0"
          >
            <Menu className="h-4 w-4" />
          </button>

          <BrandLogo href="/dashboard" variant="light" />
        </div>

        {/* Middle: Navigation Links with Traveling Active Pill */}
        <div className="hidden sm:flex items-center gap-1">
          {navLinks.map((link) => {
            const active = isActive(link.href, link.exact);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "pressable relative rounded-full px-3.5 py-1 text-[13px] font-medium transition-colors duration-200 whitespace-nowrap",
                  active
                    ? "text-[#F7F1E6]"
                    : "text-[#E3D5BD] hover:text-[#F7F1E6]"
                )}
              >
                {active && (
                  <>
                    <motion.span
                      layoutId="navbar-active-pill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                      className="absolute inset-0 rounded-full bg-[#897966]/30"
                      aria-hidden="true"
                    />
                    <motion.span
                      layoutId="navbar-active-dot"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                      className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#873F38]"
                      aria-hidden="true"
                    />
                  </>
                )}
                <span className="relative z-10">{link.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Right: Theme, Settings & Avatar */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <ThemeToggle className="w-8 h-8 rounded-full text-[#E3D5BD] hover:text-[#F7F1E6] hover:bg-[#897966]/25" />

          <Link
            href="/dashboard/settings"
            aria-label="Workspace settings"
            className="pressable inline-flex items-center justify-center w-8 h-8 rounded-full text-[#E3D5BD] hover:text-[#F7F1E6] hover:bg-[#897966]/25 group"
          >
            <SlidersHorizontal className="h-4 w-4 transition-transform duration-200 group-hover:rotate-12" />
          </Link>

          <Link
            href="/dashboard/settings"
            title={userName}
            className="pressable rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#873F38]"
          >
            <Avatar
              name={userName}
              className="h-8 w-8 border border-[#CDBB9E]/60 bg-[#4a3a2d] text-[#F7F1E6] text-[11px]"
            />
          </Link>
        </div>
      </nav>
    </header>
  );
}
