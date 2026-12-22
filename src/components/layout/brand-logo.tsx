import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  href?: string;
  className?: string;
  variant?: "default" | "light";
}

export function BrandLogo({
  href = "/",
  className,
  variant = "default",
}: BrandLogoProps) {
  const isLight = variant === "light";

  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2 rounded-full py-1 pr-2 transition-opacity hover:opacity-90 group",
        className
      )}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={cn(
          "shrink-0 transition-transform duration-150 group-hover:-translate-y-px",
          isLight ? "text-[#F7F1E6]" : "text-foreground"
        )}
      >
        <path
          d="M12 2L16.5 11.5L14 19H10L7.5 11.5L12 2Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="11" r="1.6" fill="#873F38" />
        <path
          d="M12 19V22"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={cn(
          "font-display text-xl font-semibold tracking-wide leading-none",
          isLight ? "text-[#F7F1E6]" : "text-foreground"
        )}
      >
        VoxNote
      </span>
    </Link>
  );
}
