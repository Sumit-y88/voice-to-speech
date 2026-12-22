import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { getUserTranscripts } from "@/lib/services/transcript-queries";
import { DashboardShell } from "@/components/layout/dashboard-sidebar";

async function AuthenticatedShell({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const transcripts = await getUserTranscripts(session.user.id);

  return (
    <DashboardShell
      userName={session.user.name ?? "VoxNote Writer"}
      userEmail={session.user.email ?? ""}
      transcriptCount={transcripts.length}
    >
      {children}
    </DashboardShell>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex flex-col desk-surface">
          <div className="pt-4 px-4">
            <div className="dynamic-island mx-auto h-12 max-w-2xl rounded-full opacity-70" />
          </div>
          <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 pt-6 flex gap-6">
            <div className="hidden md:block w-60 shrink-0 rounded-sm border border-faded-tan bg-ivory/70 h-[500px]" />
            <div className="flex-1" />
          </div>
        </div>
      }
    >
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
