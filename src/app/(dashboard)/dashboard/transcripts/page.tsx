import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { getUserTranscripts } from "@/lib/services/transcript-queries";
import { Skeleton } from "@/components/ui/skeleton";
import { TranscriptList } from "@/components/dashboard/transcript-list";

async function AllTranscriptsContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const [transcripts, params] = await Promise.all([
    getUserTranscripts(session.user.id),
    searchParams,
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Transcript Library
        </h1>
        <p className="mt-1 text-sm text-muted">
          Search, filter by date or language, and manage all your saved
          transcripts.
        </p>
      </div>

      <TranscriptList
        transcripts={transcripts}
        initialSearch={params.q ?? ""}
      />
    </div>
  );
}

export default function AllTranscriptsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-[420px] w-full rounded-2xl" />}>
      <AllTranscriptsContent searchParams={searchParams} />
    </Suspense>
  );
}
