import Link from "next/link";
import { AudioLines } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  href?: string;
  className?: string;
}

export function BrandLogo({ href = "/", className }: BrandLogoProps) {
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-2 group", className)}
    >
      <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground transition-opacity group-hover:opacity-90">
        <AudioLines className="h-4 w-4" />
      </div>
      <span className="text-sm font-semibold tracking-tight text-foreground">
        VoxNote
      </span>
    </Link>
  );
}
