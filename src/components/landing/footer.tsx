import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Button } from "@/components/ui/button";

export function LandingFooter() {
  return (
    <footer className="py-14 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="paper-stack">
          <div className="relative z-10 rounded-sm border border-faded-tan bg-ivory p-6 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-[var(--shadow-card)]">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-vintage-burgundy block mb-1">
                Colophon
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-foreground">
                Every spoken word deserves a place on paper.
              </h2>
              <p className="mt-2 text-sm text-muted max-w-xl">
                Open your desk and turn your next recording into a clean,
                searchable manuscript in seconds.
              </p>
            </div>
            <Link href="/register" className="w-full md:w-auto shrink-0">
              <Button size="lg" className="w-full md:w-auto">
                Open Your Desk
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>

        <div className="mt-12 flex items-center gap-3">
          <div className="h-px flex-1 bg-faded-tan" />
          <span className="font-display text-sm text-muted" aria-hidden="true">✦</span>
          <div className="h-px flex-1 bg-faded-tan" />
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted text-center sm:text-left">
          <BrandLogo />
          <p className="font-display italic text-sm text-foreground">
            “Speak naturally. Let the ink remember.” — VoxNote Folio
          </p>
        </div>
      </div>
    </footer>
  );
}
