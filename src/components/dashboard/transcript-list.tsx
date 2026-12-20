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
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/components/ui/toast";

const PAGE_SIZE = 10;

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
  emptyDescription = "Record audio or upload a file to create your first transcript.",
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
    toast.success("Transcript copied");
  };

  return (
    <div className="space-y-4">
      {showFilters && (
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter transcripts..."
              className="pl-9 h-9"
            />
          </div>
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as DateFilter)}
            aria-label="Filter by date"
            className="h-9 rounded-md border border-border bg-surface px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-border-strong"
          >
            <option value="all">All dates</option>
            <option value="today">Today</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
          </select>
          <select
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value)}
            aria-label="Filter by language"
            className="h-9 rounded-md border border-border bg-surface px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-border-strong"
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
        <Card className="p-12 text-center border-dashed">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-surface-elevated text-muted mb-3">
            <FileAudio className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-semibold text-foreground">{emptyTitle}</h3>
          <p className="mt-1 text-xs text-muted max-w-md mx-auto">
            {emptyDescription}
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transcript</TableHead>
                  <TableHead className="hidden sm:table-cell">Language</TableHead>
                  <TableHead className="hidden md:table-cell">Duration</TableHead>
                  <TableHead>AI Status</TableHead>
                  <TableHead className="hidden lg:table-cell">Created</TableHead>
                  <TableHead className="text-right w-14">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginated.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="max-w-[300px]">
                      <Link
                        href={`/transcripts/${item.id}`}
                        className="group block space-y-0.5"
                      >
                        <div className="flex items-center gap-1.5 font-medium text-foreground group-hover:underline">
                          {item.isFavorite && (
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400 shrink-0" />
                          )}
                          <span className="truncate">{item.title}</span>
                        </div>
                        <p className="text-xs text-muted truncate">
                          {item.transcriptionText}
                        </p>
                      </Link>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell uppercase text-xs text-muted">
                      {item.language}
                    </TableCell>
                    <TableCell className="hidden md:table-cell font-mono text-xs text-muted">
                      {formatDuration(item.duration)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          item.aiStatus === "completed" ? "success" : "secondary"
                        }
                      >
                        {item.aiStatus === "completed" ? "Analyzed" : "Ready"}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-xs text-muted">
                      {new Date(item.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu
                        trigger={
                          <Button
                            variant="ghost"
                            size="icon"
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
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {totalPages > 1 && (
            <div className="flex items-center justify-between text-xs text-muted">
              <span>
                Page {safePage} of {totalPages} ({filtered.length} total)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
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
