import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { getUserTranscriptById } from "@/lib/services/transcript-queries";
import { TranscriptWorkspace } from "@/components/transcript/transcript-workspace";
import { Skeleton } from "@/components/ui/skeleton";

async function TranscriptDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const { id } = await params;
  const transcript = await getUserTranscriptById(session.user.id, id);

  if (!transcript) {
    notFound();
  }

  return <TranscriptWorkspace transcript={transcript} />;
}

export default function TranscriptDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-[520px] w-full rounded-xl" />}>
      <TranscriptDetailContent params={params} />
    </Suspense>
  );
}
