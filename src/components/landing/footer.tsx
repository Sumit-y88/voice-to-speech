import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Button } from "@/components/ui/button";

export function LandingFooter() {
  return (
    <footer className="bg-surface/40">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16">
        <div className="rounded-2xl border border-border bg-surface p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-[var(--shadow-card)]">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-foreground">
              Ready to organize your voice notes with AI?
            </h2>
            <p className="mt-2 text-sm text-muted max-w-xl">
              Create an account and turn your next recording into a clean,
              searchable workspace in seconds.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/register">
              <Button size="lg">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border pt-8 text-xs text-muted">
          <BrandLogo />
          <p>
            VoxNote — Your Voice. Organized by AI. Built with Next.js, Groq
            Whisper &amp; LangChain.
          </p>
        </div>
      </div>
    </footer>
  );
}
