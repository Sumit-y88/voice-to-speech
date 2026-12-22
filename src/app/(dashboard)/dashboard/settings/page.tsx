import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { getUserTranscripts } from "@/lib/services/transcript-queries";
import { formatDuration } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar } from "@/components/ui/avatar";
import { AppearanceCard } from "@/components/settings/appearance-card";

async function SettingsContent() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const transcripts = await getUserTranscripts(session.user.id);
  const totalSeconds = transcripts.reduce((sum, t) => sum + t.duration, 0);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-vintage-burgundy block mb-1">
          Preferences
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
          Settings
        </h1>
        <p className="mt-1 text-sm text-muted">
          Manage your profile, folio appearance, and transcription configuration.
        </p>
      </div>

      {/* Profile & Account */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar
              name={session.user.name ?? "VoxNote Writer"}
              className="h-10 w-10 text-sm bg-vintage-burgundy text-[#F7F1E6]"
            />
            <div className="min-w-0">
              <CardTitle className="truncate">
                {session.user.name ?? "VoxNote Writer"}
              </CardTitle>
              <CardDescription className="truncate">
                {session.user.email}
              </CardDescription>
            </div>
          </div>
          <Badge variant="success">Active Session</Badge>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted border-t border-faded-tan pt-4">
          <div className="flex justify-between gap-4">
            <span>Authentication</span>
            <span className="text-foreground text-right">Auth.js (JWT + bcryptjs)</span>
          </div>
          <div className="flex justify-between gap-4">
            <span>Database</span>
            <span className="text-foreground text-right">MongoDB Atlas + Mongoose</span>
          </div>
        </CardContent>
      </Card>

      {/* Appearance */}
      <AppearanceCard />

      {/* Usage */}
      <Card>
        <CardHeader>
          <CardTitle>Folio Usage</CardTitle>
          <CardDescription>
            Summary of transcripts bound in your account.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted">
          <div className="flex justify-between border-b border-faded-tan pb-2">
            <span>Saved Transcripts</span>
            <span className="font-mono text-foreground tabular-nums">
              {transcripts.length}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Total Transcribed Audio</span>
            <span className="font-mono text-foreground tabular-nums">
              {formatDuration(totalSeconds)}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Server AI & STT Providers */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>AI &amp; Speech Providers</CardTitle>
            <CardDescription>
              Configured securely via server environment variables.
            </CardDescription>
          </div>
          <Badge variant="secondary">Server-Side</Badge>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted">
          <div className="flex justify-between gap-4 border-b border-faded-tan pb-2">
            <span>Speech-to-Text</span>
            <span className="font-mono text-xs text-foreground text-right">
              whisper-large-v3-turbo (Groq)
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span>AI Orchestration</span>
            <span className="font-mono text-xs text-foreground text-right">
              LangChain.js + Background Jobs
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[420px] w-full rounded-sm" />}>
      <SettingsContent />
    </Suspense>
  );
}
