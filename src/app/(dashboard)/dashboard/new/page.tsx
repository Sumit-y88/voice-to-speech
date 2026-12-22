import { Suspense } from "react";
import { RecordingWorkspace } from "@/components/recording/recording-workspace";
import { Skeleton } from "@/components/ui/skeleton";

async function NewTranscriptionContent({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const params = await searchParams;
  const initialMode =
    params.mode === "upload"
      ? "upload"
      : params.mode === "live"
      ? "live"
      : "record";

  return <RecordingWorkspace initialMode={initialMode} />;
}

export default function NewTranscriptionPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-[520px] w-full rounded-sm" />}>
      <NewTranscriptionContent searchParams={searchParams} />
    </Suspense>
  );
}
