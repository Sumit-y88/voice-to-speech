import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { getUserTranscripts } from "@/lib/services/transcript-queries";
import { Skeleton } from "@/components/ui/skeleton";
import { TranscriptList } from "@/components/dashboard/transcript-list";

async function FavoritesContent() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const favorites = await getUserTranscripts(session.user.id, {
    favoriteOnly: true,
  });

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-vintage-burgundy block mb-1">
          Pinned Folios
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
          Favorites
        </h1>
        <p className="mt-1 text-sm text-muted">
          Quick access to your bookmarked recordings and meeting notes.
        </p>
      </div>

      <TranscriptList
        transcripts={favorites}
        emptyTitle="No favorite folios yet"
        emptyDescription="Star a transcript from its workspace to pin it here."
      />
    </div>
  );
}

export default function FavoritesPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[420px] w-full rounded-sm" />}>
      <FavoritesContent />
    </Suspense>
  );
}
