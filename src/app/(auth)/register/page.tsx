import { Suspense } from "react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { AuthForm } from "@/components/auth/auth-form";
import { Skeleton } from "@/components/ui/skeleton";

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex flex-col desk-surface px-4">
      <header className="pt-4">
        <div className="dynamic-island mx-auto flex max-w-md items-center justify-between rounded-full px-4 py-2">
          <BrandLogo variant="light" />
          <ThemeToggle className="text-[#E3D5BD] hover:text-[#F7F1E6] hover:bg-[#897966]/25" />
        </div>
      </header>
      <main className="flex-1 flex items-center justify-center py-8 sm:py-12">
        <Suspense fallback={<Skeleton className="h-[520px] w-full max-w-md rounded-sm" />}>
          <AuthForm mode="register" />
        </Suspense>
      </main>
    </div>
  );
}
