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
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Settings
        </h1>
        <p className="mt-1 text-sm text-muted">
          Manage your profile, workspace theme, and transcription configuration.
        </p>
      </div>

      {/* Profile & Account */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Avatar
              name={session.user.name ?? "VoxNote User"}
              className="h-10 w-10 text-sm"
            />
            <div>
              <CardTitle>{session.user.name ?? "VoxNote User"}</CardTitle>
              <CardDescription>{session.user.email}</CardDescription>
            </div>
          </div>
          <Badge variant="success">Active Session</Badge>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted border-t border-border pt-4">
          <div className="flex justify-between">
            <span>Authentication</span>
            <span className="text-foreground">Auth.js (JWT + bcryptjs)</span>
          </div>
          <div className="flex justify-between">
            <span>Database</span>
            <span className="text-foreground">MongoDB Atlas + Mongoose</span>
          </div>
        </CardContent>
      </Card>

      {/* Appearance */}
      <AppearanceCard />

      {/* Usage */}
      <Card>
        <CardHeader>
          <CardTitle>Workspace Usage</CardTitle>
          <CardDescription>
            Summary of transcripts stored in your account.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted">
          <div className="flex justify-between border-b border-border pb-2">
            <span>Saved Transcripts</span>
            <span className="font-mono text-foreground">{transcripts.length}</span>
          </div>
          <div className="flex justify-between">
            <span>Total Transcribed Audio</span>
            <span className="font-mono text-foreground">
              {formatDuration(totalSeconds)}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Server AI & STT Providers */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>AI &amp; Speech Providers</CardTitle>
            <CardDescription>
              Configured securely via server environment variables.
            </CardDescription>
          </div>
          <Badge>Server-Side</Badge>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted">
          <div className="flex justify-between border-b border-border pb-2">
            <span>Speech-to-Text</span>
            <span className="font-mono text-xs text-foreground">
              whisper-large-v3-turbo (Groq)
            </span>
          </div>
          <div className="flex justify-between">
            <span>AI Orchestration</span>
            <span className="font-mono text-xs text-foreground">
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
    <Suspense fallback={<Skeleton className="h-[420px] w-full rounded-2xl" />}>
      <SettingsContent />
    </Suspense>
  );
}
