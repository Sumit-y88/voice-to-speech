import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { DashboardShell } from "@/components/layout/dashboard-sidebar";

async function AuthenticatedShell({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  return (
    <DashboardShell
      userName={session.user.name ?? "VoxNote User"}
      userEmail={session.user.email ?? ""}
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
        <div className="min-h-screen flex bg-background">
          <div className="hidden lg:block w-64 shrink-0 border-r border-border bg-sidebar" />
          <div className="flex-1" />
        </div>
      }
    >
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
