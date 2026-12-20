"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, Mic, Menu } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface DashboardHeaderProps {
  userName: string;
  onOpenMobileMenu: () => void;
}

export function DashboardHeader({
  userName,
  onOpenMobileMenu,
}: DashboardHeaderProps) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/dashboard/transcripts?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/dashboard/transcripts");
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-background/85 backdrop-blur-md px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden rounded-lg p-2 text-muted hover:text-foreground hover:bg-surface-elevated cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>

        <form
          onSubmit={handleSearchSubmit}
          className="relative hidden sm:block w-full max-w-sm"
        >
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted pointer-events-none" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search transcripts..."
            aria-label="Search transcripts"
            className="h-9 pl-9 bg-surface/80 text-xs"
          />
        </form>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <ThemeToggle />

        <Link href="/dashboard/new">
          <Button size="sm" className="gap-1.5">
            <Mic className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">New Recording</span>
            <span className="sm:hidden">Record</span>
          </Button>
        </Link>

        <Link
          href="/dashboard/settings"
          title="Account & Settings"
          className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Avatar name={userName} />
        </Link>
      </div>
    </header>
  );
}
