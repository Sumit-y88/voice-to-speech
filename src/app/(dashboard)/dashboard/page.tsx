import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Mic,
  Upload,
  Radio,
  Star,
  ArrowRight,
  Clock,
  Sparkles,
  FileText,
} from "lucide-react";
import { auth } from "@/lib/auth/auth";
import { getUserTranscripts } from "@/lib/services/transcript-queries";
import { formatDuration } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function toRoman(num: number): string {
  const map: Array<[number, string]> = [
    [1000, "M"],
    [900, "CM"],
    [500, "D"],
    [400, "CD"],
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let n = Math.max(1, num);
  let out = "";
  for (const [val, sym] of map) {
    while (n >= val) {
      out += sym;
      n -= val;
    }
  }
  return out;
}

function formatDateLabel(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

async function DashboardOverviewContent() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const transcripts = await getUserTranscripts(session.user.id);
  const totalRecordings = transcripts.length;
  const totalDuration = transcripts.reduce((sum, item) => sum + item.duration, 0);
  const analyzedCount = transcripts.filter(
    (item) => item.aiStatus === "completed"
  ).length;
  const favoritesCount = transcripts.filter((item) => item.isFavorite).length;
  const recent = transcripts.slice(0, 6);

  return (
    <div className="space-y-10">
      {/* Editorial Greeting Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-5 pt-1">
        <div className="text-center md:text-left">
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-vintage-burgundy block mb-1.5">
            I · Writing Desk
          </span>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-foreground leading-[1.1] text-balance">
            Your thoughts, preserved in ink.
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Every spoken word deserves a place on paper.
            {session.user.name ? ` Welcome back, ${session.user.name}.` : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center md:justify-end gap-2">
          <Link href="/dashboard/new">
            <Button>
              <Mic className="h-4 w-4" />
              New Recording
            </Button>
          </Link>
          <Link href="/dashboard/new?mode=upload">
            <Button variant="secondary">
              <Upload className="h-4 w-4" />
              Upload
            </Button>
          </Link>
          <Link href="/dashboard/new?mode=live">
            <Button variant="secondary">
              <Radio className="h-4 w-4" />
              Live Dictation
            </Button>
          </Link>
        </div>
      </section>

      {/* Stacked Paper Desk Summary Folio */}
      <section aria-label="Writing desk summary" className="paper-stack">
        <div className="relative z-10 rounded-sm border border-faded-tan bg-ivory p-5 sm:p-7 shadow-[var(--shadow-card)]">
          <header className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-faded-tan">
            <span className="font-mono text-xs text-muted tabular-nums">
              {formatDateLabel(new Date().toISOString())}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-antique-cream border border-faded-tan px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-muted-olive" />
              Ready for Ink
            </span>
          </header>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 pt-5">
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                <FileText className="h-3.5 w-3.5 text-vintage-burgundy" />
                Manuscripts
              </p>
              <p className="font-display text-3xl font-semibold text-foreground tabular-nums">
                {totalRecordings}
              </p>
            </div>

            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                <Clock className="h-3.5 w-3.5 text-vintage-burgundy" />
                Recorded Time
              </p>
              <p className="font-mono text-2xl font-bold text-foreground tabular-nums pt-0.5">
                {formatDuration(totalDuration)}
              </p>
            </div>

            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                <Sparkles className="h-3.5 w-3.5 text-muted-olive" />
                AI Analyzed
              </p>
              <p className="font-display text-3xl font-semibold text-foreground tabular-nums">
                {analyzedCount}
              </p>
            </div>

            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                <Star className="h-3.5 w-3.5 text-muted-olive" />
                Favorites
              </p>
              <p className="font-display text-3xl font-semibold text-foreground tabular-nums">
                {favoritesCount}
              </p>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-faded-tan/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="font-display italic text-base text-foreground">
              Ready to capture a new voice note? Press the wax seal to begin.
            </p>
            <Link href="/dashboard/new" className="shrink-0">
              <Button variant="olive" size="sm">
                <Mic className="h-3.5 w-3.5" />
                Open Recording Page
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Recently Written 3-Column Folio Grid */}
      <section aria-label="Recently written transcripts" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-faded-tan pb-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted block mb-1">
              II · Archive
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-foreground leading-none">
              Recently Written
            </h2>
          </div>
          <Link
            href="/dashboard/transcripts"
            className="inline-flex items-center gap-1 text-[13px] font-medium text-vintage-burgundy hover:underline"
          >
            <span>View all pages</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="rounded-sm border border-dashed border-faded-tan bg-ivory/80 p-10 text-center space-y-3">
            <Mic className="h-6 w-6 text-vintage-burgundy mx-auto" />
            <p className="font-display text-2xl font-semibold text-foreground">
              Your ledger is still blank
            </p>
            <p className="text-sm text-muted max-w-md mx-auto">
              Start a voice recording or upload an audio file and watch your
              spoken thoughts settle into ink.
            </p>
            <div className="pt-2">
              <Link href="/dashboard/new">
                <Button>Start Recording</Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
            {recent.map((item, idx) => {
              const excerptSource =
                item.summary?.shortSummary || item.transcriptionText || "";
              const excerpt =
                excerptSource.length > 130
                  ? `${excerptSource.slice(0, 128).trimEnd()}...`
                  : excerptSource || "Open this folio to inspect the transcript.";
              const wordCount = item.transcriptionText
                .trim()
                .split(/\s+/)
                .filter(Boolean).length;
              const folioNumber = Math.max(1, totalRecordings - idx);

              return (
                <Link
                  key={item.id}
                  href={`/transcripts/${item.id}`}
                  className="group block h-full"
                >
                  <article
                    className={`card-lift h-full rounded-sm border border-faded-tan p-5 shadow-[0_6px_18px_-8px_rgba(53,41,31,0.12)] flex flex-col justify-between gap-4 ${
                      idx % 2 === 1
                        ? "bg-paper-light/60 group-hover:bg-ivory"
                        : "bg-ivory group-hover:bg-paper-light/70"
                    }`}
                  >
                    <header className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-vintage-burgundy">
                          Folio {toRoman(folioNumber)}
                        </span>
                        {item.isFavorite && (
                          <Star className="h-3.5 w-3.5 fill-vintage-burgundy text-vintage-burgundy shrink-0" />
                        )}
                      </div>
                      <h3 className="font-display text-xl font-semibold text-foreground leading-snug line-clamp-2 group-hover:text-vintage-burgundy transition-colors">
                        {item.title}
                      </h3>
                    </header>

                    <p className="text-[13px] text-muted leading-relaxed line-clamp-3 flex-1">
                      {excerpt}
                    </p>

                    <footer className="flex items-center justify-between gap-2 pt-3 border-t border-faded-tan font-mono text-[11px] text-muted tabular-nums">
                      <span>{formatDateLabel(item.createdAt)}</span>
                      <span>
                        {formatDuration(item.duration)} · {wordCount}w
                      </span>
                    </footer>
                  </article>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function DashboardOverviewPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[480px] w-full rounded-sm" />}>
      <DashboardOverviewContent />
    </Suspense>
  );
}
