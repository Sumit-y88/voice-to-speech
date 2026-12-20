import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Mic,
  Upload,
  FileText,
  Clock,
  Sparkles,
  Star,
  ArrowUpRight,
  Radio,
} from "lucide-react";
import { auth } from "@/lib/auth/auth";
import { getUserTranscripts } from "@/lib/services/transcript-queries";
import { formatDuration } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

async function DashboardOverviewContent() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const transcripts = await getUserTranscripts(session.user.id);
  const totalRecordings = transcripts.length;
  const totalDuration = transcripts.reduce(
    (sum, item) => sum + item.duration,
    0
  );
  const analyzedCount = transcripts.filter(
    (item) => item.aiStatus === "completed"
  ).length;
  const favoritesCount = transcripts.filter((item) => item.isFavorite).length;
  const recent = transcripts.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Dashboard
          </h1>
          <p className="text-sm text-muted">
            Welcome back, {session.user.name ?? "there"}. Here&apos;s your
            voice workspace overview.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/dashboard/new">
            <Button>
              <Mic className="h-4 w-4" />
              New Recording
            </Button>
          </Link>
          <Link href="/dashboard/new?mode=upload">
            <Button variant="outline">
              <Upload className="h-4 w-4" />
              Upload
            </Button>
          </Link>
          <Link href="/dashboard/new?mode=live">
            <Button variant="outline">
              <Radio className="h-4 w-4" />
              Live Dictation
            </Button>
          </Link>
        </div>
      </div>

      {/* Classic shadcn 4-column KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted">
              Total Transcripts
            </CardTitle>
            <FileText className="h-4 w-4 text-muted" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRecordings}</div>
            <p className="text-xs text-muted mt-1">Saved recordings</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted">
              Total Duration
            </CardTitle>
            <Clock className="h-4 w-4 text-muted" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatDuration(totalDuration)}
            </div>
            <p className="text-xs text-muted mt-1">Audio transcribed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted">
              AI Analyzed
            </CardTitle>
            <Sparkles className="h-4 w-4 text-muted" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyzedCount}</div>
            <p className="text-xs text-muted mt-1">Summaries &amp; actions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted">
              Favorites
            </CardTitle>
            <Star className="h-4 w-4 text-muted" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{favoritesCount}</div>
            <p className="text-xs text-muted mt-1">Starred notes</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Table + Side Panel */}
      <div className="grid gap-4 lg:grid-cols-7">
        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Transcripts</CardTitle>
              <CardDescription>
                Your latest voice recordings and uploaded audio files.
              </CardDescription>
            </div>
            <Link
              href="/dashboard/transcripts"
              className="text-xs font-medium text-foreground hover:underline"
            >
              View all →
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {recent.length === 0 ? (
              <div className="p-10 text-center border-t border-border">
                <Mic className="h-6 w-6 text-muted mx-auto mb-2" />
                <p className="text-sm font-medium text-foreground">
                  No transcripts yet
                </p>
                <p className="text-xs text-muted mt-1">
                  Record your voice or upload an audio file to get started.
                </p>
                <Link href="/dashboard/new" className="inline-block mt-4">
                  <Button size="sm">Start Recording</Button>
                </Link>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead className="hidden sm:table-cell">Lang</TableHead>
                    <TableHead className="hidden md:table-cell">Duration</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Open</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recent.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium max-w-[220px] truncate">
                        <Link
                          href={`/transcripts/${item.id}`}
                          className="hover:underline inline-flex items-center gap-1.5"
                        >
                          {item.isFavorite && (
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400 shrink-0" />
                          )}
                          <span className="truncate">{item.title}</span>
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
                            item.aiStatus === "completed"
                              ? "success"
                              : "secondary"
                          }
                        >
                          {item.aiStatus === "completed" ? "Analyzed" : "Ready"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Link
                          href={`/transcripts/${item.id}`}
                          aria-label={`Open ${item.title}`}
                          className="inline-flex items-center justify-center rounded-md p-1.5 text-muted hover:text-foreground hover:bg-surface-elevated"
                        >
                          <ArrowUpRight className="h-4 w-4" />
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Capabilities</CardTitle>
            <CardDescription>Quick shortcuts</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <Link
              href="/dashboard/new"
              className="block rounded-lg border border-border p-3 hover:bg-surface-elevated/60 transition-colors"
            >
              <p className="font-medium text-foreground">Microphone Studio</p>
              <p className="text-muted mt-0.5">
                Live waveform + pause/resume capture
              </p>
            </Link>
            <Link
              href="/dashboard/new?mode=upload"
              className="block rounded-lg border border-border p-3 hover:bg-surface-elevated/60 transition-colors"
            >
              <p className="font-medium text-foreground">
                Hinglish → Proper English
              </p>
              <p className="text-muted mt-0.5">
                Convert spoken notes into clean English
              </p>
            </Link>
            <Link
              href="/dashboard/favorites"
              className="block rounded-lg border border-border p-3 hover:bg-surface-elevated/60 transition-colors"
            >
              <p className="font-medium text-foreground">Starred Notes</p>
              <p className="text-muted mt-0.5">
                {favoritesCount} favorite transcripts pinned
              </p>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function DashboardOverviewPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[480px] w-full rounded-xl" />}>
      <DashboardOverviewContent />
    </Suspense>
  );
}
