"use client";

import * as React from "react";
import Link from "next/link";
import {
  Search,
  Star,
  FileAudio,
  MoreHorizontal,
  Copy,
  ExternalLink,
} from "lucide-react";
import type { TranscriptRecord } from "@/types";
import { formatDuration } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { useToast } from "@/components/ui/toast";

const PAGE_SIZE = 9;

interface TranscriptListProps {
  transcripts: TranscriptRecord[];
  initialSearch?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  showFilters?: boolean;
}

type DateFilter = "all" | "today" | "7d" | "30d";

export function TranscriptList({
  transcripts,
  initialSearch = "",
  emptyTitle = "No transcripts found",
  emptyDescription = "Record audio or upload a file to create your first manuscript.",
  showFilters = true,
}: TranscriptListProps) {
  const { toast } = useToast();
  const [search, setSearch] = React.useState(initialSearch);
  const [languageFilter, setLanguageFilter] = React.useState("all");
  const [dateFilter, setDateFilter] = React.useState<DateFilter>("all");
  const [page, setPage] = React.useState(1);
  const [referenceNow] = React.useState(() => Date.now());

  const languages = React.useMemo(() => {
    const set = new Set(transcripts.map((t) => t.language));
    return ["all", ...Array.from(set)];
  }, [transcripts]);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();

    return transcripts.filter((t) => {
      const matchesLanguage =
        languageFilter === "all" || t.language === languageFilter;

      const matchesQuery =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.transcriptionText.toLowerCase().includes(q);

      let matchesDate = true;
      if (dateFilter !== "all") {
        const createdMs = new Date(t.createdAt).getTime();
        const dayMs = 24 * 60 * 60 * 1000;
        if (dateFilter === "today") {
          const startOfToday = new Date(referenceNow);
          startOfToday.setHours(0, 0, 0, 0);
          matchesDate = createdMs >= startOfToday.getTime();
        } else if (dateFilter === "7d") {
          matchesDate = referenceNow - createdMs <= 7 * dayMs;
        } else if (dateFilter === "30d") {
          matchesDate = referenceNow - createdMs <= 30 * dayMs;
        }
      }

      return matchesLanguage && matchesQuery && matchesDate;
    });
  }, [transcripts, search, languageFilter, dateFilter, referenceNow]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = React.useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

  const handleCopyText = async (text: string) => {
    await navigator.clipboard.writeText(text);
    toast.success("Transcript copied to clipboard");
  };

  return (
    <div className="space-y-5">
      {showFilters && (
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted pointer-events-none" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search manuscripts..."
              className="pl-9 h-10 bg-ivory"
            />
          </div>
          <select
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value as DateFilter);
              setPage(1);
            }}
            aria-label="Filter by date"
            className="h-10 rounded-sm border border-faded-tan bg-ivory px-3 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vintage-burgundy/50"
          >
            <option value="all">All dates</option>
            <option value="today">Today</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
          </select>
          <select
            value={languageFilter}
            onChange={(e) => {
              setLanguageFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by language"
            className="h-10 rounded-sm border border-faded-tan bg-ivory px-3 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vintage-burgundy/50"
          >
            {languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang === "all" ? "All languages" : lang.toUpperCase()}
              </option>
            ))}
          </select>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-sm border border-dashed border-faded-tan bg-ivory/80 p-12 text-center space-y-2">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-sm bg-antique-cream border border-faded-tan text-vintage-burgundy mb-2">
            <FileAudio className="h-5 w-5" />
          </div>
          <h3 className="font-display text-2xl font-semibold text-foreground">
            {emptyTitle}
          </h3>
          <p className="text-sm text-muted max-w-md mx-auto">
            {emptyDescription}
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
            {paginated.map((item, idx) => {
              const wordCount = item.transcriptionText
                .trim()
                .split(/\s+/)
                .filter(Boolean).length;
              const excerpt =
                (item.summary?.shortSummary || item.transcriptionText).slice(
                  0,
                  140
                ) || "Open this manuscript to inspect the transcript.";

              return (
                <article
                  key={item.id}
                  className={`card-lift h-full rounded-sm border border-faded-tan p-5 shadow-[0_6px_18px_-8px_rgba(53,41,31,0.12)] flex flex-col justify-between gap-4 ${
                    idx % 2 === 1 ? "bg-paper-light/60 hover:bg-ivory" : "bg-ivory hover:bg-paper-light/70"
                  }`}
                >
                  <header className="flex items-start justify-between gap-2">
                    <Link
                      href={`/transcripts/${item.id}`}
                      className="min-w-0 flex-1 space-y-1 group"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                          {item.language}
                        </span>
                        <Badge
                          variant={
                            item.aiStatus === "completed"
                              ? "success"
                              : "secondary"
                          }
                          className="px-2 py-0 text-[10px]"
                        >
                          {item.aiStatus === "completed" ? "Analyzed" : "Ready"}
                        </Badge>
                        {item.isFavorite && (
                          <Star className="h-3 w-3 fill-vintage-burgundy text-vintage-burgundy shrink-0" />
                        )}
                      </div>
                      <h3 className="font-display text-xl font-semibold text-foreground leading-snug line-clamp-2 group-hover:text-vintage-burgundy transition-colors">
                        {item.title}
                      </h3>
                    </Link>

                    <DropdownMenu
                      trigger={
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 shrink-0"
                          aria-label="Transcript actions"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      }
                    >
                      <Link href={`/transcripts/${item.id}`}>
                        <DropdownMenuItem>
                          <ExternalLink className="h-3.5 w-3.5 text-muted" />
                          Open workspace
                        </DropdownMenuItem>
                      </Link>
                      <DropdownMenuItem
                        onClick={() =>
                          void handleCopyText(item.transcriptionText)
                        }
                      >
                        <Copy className="h-3.5 w-3.5 text-muted" />
                        Copy transcript
                      </DropdownMenuItem>
                    </DropdownMenu>
                  </header>

                  <Link href={`/transcripts/${item.id}`} className="flex-1 block">
                    <p className="text-[13px] text-muted leading-relaxed line-clamp-3">
                      {excerpt}
                    </p>
                  </Link>

                  <footer className="flex items-center justify-between gap-2 pt-3 border-t border-faded-tan font-mono text-[11px] text-muted tabular-nums">
                    <span>
                      {new Date(item.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                    <span>
                      {formatDuration(item.duration)} · {wordCount}w
                    </span>
                  </footer>
                </article>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 font-mono text-xs text-muted tabular-nums">
              <span>
                Page {safePage} of {totalPages} ({filtered.length} total)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
