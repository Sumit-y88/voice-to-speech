import Link from "next/link";
import { BrandLogo } from "@/components/layout/brand-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export function LandingNavbar() {
  return (
    <header className="sticky top-4 z-40 px-4 sm:px-6 pointer-events-none">
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto dynamic-island mx-auto flex max-w-3xl items-center justify-between gap-3 rounded-full px-4 sm:px-5 py-2"
      >
        <BrandLogo variant="light" />

        <div className="hidden md:flex items-center gap-1 text-[13px] font-medium">
          <a
            href="#features"
            className="pressable rounded-full px-3 py-1.5 text-[#E3D5BD] hover:bg-[#897966]/25 hover:text-[#F7F1E6]"
          >
            Features
          </a>
          <a
            href="#how-it-works"
            className="pressable rounded-full px-3 py-1.5 text-[#E3D5BD] hover:bg-[#897966]/25 hover:text-[#F7F1E6]"
          >
            Process
          </a>
          <a
            href="#ai-capabilities"
            className="pressable rounded-full px-3 py-1.5 text-[#E3D5BD] hover:bg-[#897966]/25 hover:text-[#F7F1E6]"
          >
            Craft
          </a>
          <a
            href="#use-cases"
            className="pressable rounded-full px-3 py-1.5 text-[#E3D5BD] hover:bg-[#897966]/25 hover:text-[#F7F1E6]"
          >
            Archive
          </a>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <ThemeToggle className="text-[#E3D5BD] hover:text-[#F7F1E6] hover:bg-[#897966]/25" />
          <Link
            href="/login"
            className="pressable hidden sm:inline-flex items-center justify-center rounded-full px-3 py-1.5 text-[13px] font-medium text-[#E3D5BD] hover:text-[#F7F1E6] hover:bg-[#897966]/25"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="pressable inline-flex items-center justify-center rounded-full bg-[#873F38] px-3.5 sm:px-4 py-1.5 text-[13px] font-medium text-[#F7F1E6] hover:bg-[#5e2924] whitespace-nowrap"
          >
            Open Desk
          </Link>
        </div>
      </nav>
    </header>
  );
}
