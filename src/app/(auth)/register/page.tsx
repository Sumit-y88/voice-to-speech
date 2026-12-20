import { Suspense } from "react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { AuthForm } from "@/components/auth/auth-form";
import { Skeleton } from "@/components/ui/skeleton";

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="flex items-center justify-between px-6 py-4">
        <BrandLogo />
        <ThemeToggle />
      </header>
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <Suspense fallback={<Skeleton className="h-[520px] w-full max-w-md rounded-xl" />}>
          <AuthForm mode="register" />
        </Suspense>
      </main>
    </div>
  );
}
