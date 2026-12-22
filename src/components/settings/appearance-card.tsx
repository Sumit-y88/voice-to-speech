"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function AppearanceCard() {
  const { theme, setTheme } = useTheme();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Appearance</CardTitle>
        <CardDescription>
          Choose between handmade parchment and warm espresso folio modes.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
          <button
            type="button"
            onClick={() => setTheme("light")}
            className={cn(
              "flex items-center gap-3 rounded-sm border p-3.5 text-left transition-colors cursor-pointer",
              theme === "light"
                ? "border-vintage-burgundy bg-vintage-burgundy/10 text-foreground"
                : "border-faded-tan bg-paper-light/50 text-muted hover:text-foreground hover:bg-antique-cream/60"
            )}
          >
            <Sun className="h-4 w-4 shrink-0 text-vintage-burgundy" />
            <div>
              <p className="text-sm font-medium">Parchment</p>
              <p className="text-[11px] opacity-80">Vintage light paper</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTheme("dark")}
            className={cn(
              "flex items-center gap-3 rounded-sm border p-3.5 text-left transition-colors cursor-pointer",
              theme === "dark"
                ? "border-vintage-burgundy bg-vintage-burgundy/10 text-foreground"
                : "border-faded-tan bg-paper-light/50 text-muted hover:text-foreground hover:bg-antique-cream/60"
            )}
          >
            <Moon className="h-4 w-4 shrink-0" />
            <div>
              <p className="text-sm font-medium">Espresso Folio</p>
              <p className="text-[11px] opacity-80">Warm evening ink</p>
            </div>
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
