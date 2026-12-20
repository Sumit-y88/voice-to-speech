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
          Choose how VoxNote looks on this device.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3 max-w-md">
          <button
            type="button"
            onClick={() => setTheme("dark")}
            className={cn(
              "flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer",
              theme === "dark"
                ? "border-accent bg-accent-subtle/40 text-foreground"
                : "border-border bg-background/50 text-muted hover:text-foreground"
            )}
          >
            <Moon className="h-4 w-4 shrink-0" />
            <div>
              <p className="text-sm font-medium">Dark</p>
              <p className="text-[11px] opacity-80">Deep charcoal</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTheme("light")}
            className={cn(
              "flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer",
              theme === "light"
                ? "border-accent bg-accent-subtle/40 text-foreground"
                : "border-border bg-background/50 text-muted hover:text-foreground"
            )}
          >
            <Sun className="h-4 w-4 shrink-0" />
            <div>
              <p className="text-sm font-medium">Light</p>
              <p className="text-[11px] opacity-80">Clean neutral</p>
            </div>
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
