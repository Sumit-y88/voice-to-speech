"use client";

import * as React from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastVariant = "success" | "error" | "info";

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  toast: {
    success: (title: string, description?: string) => void;
    error: (title: string, description?: string) => void;
    info: (title: string, description?: string) => void;
  };
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);

  const dismiss = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = React.useCallback(
    (variant: ToastVariant, title: string, description?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, variant, title, description }]);
      setTimeout(() => {
        dismiss(id);
      }, 4000);
    },
    [dismiss]
  );

  const value = React.useMemo<ToastContextValue>(
    () => ({
      toast: {
        success: (title, description) => push("success", title, description),
        error: (title, description) => push("error", title, description),
        info: (title, description) => push("info", title, description),
      },
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-full max-w-sm pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((item) => (
          <div
            key={item.id}
            role="status"
            className={cn(
              "pointer-events-auto flex items-start gap-3 rounded-sm border bg-[#35291F] text-[#F7F1E6] p-3.5 shadow-[0_12px_28px_-8px_rgba(53,41,31,0.45)] transition-all",
              item.variant === "success" && "border-[#737451]",
              item.variant === "error" && "border-[#873F38]",
              item.variant === "info" && "border-[#897966]"
            )}
          >
            {item.variant === "success" && (
              <CheckCircle2 className="h-4 w-4 text-[#a9ab81] shrink-0 mt-0.5" />
            )}
            {item.variant === "error" && (
              <AlertCircle className="h-4 w-4 text-[#e08b82] shrink-0 mt-0.5" />
            )}
            {item.variant === "info" && (
              <Info className="h-4 w-4 text-[#E3D5BD] shrink-0 mt-0.5" />
            )}

            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-[#F7F1E6]">{item.title}</p>
              {item.description && (
                <p className="mt-0.5 text-xs text-[#E3D5BD]/90">{item.description}</p>
              )}
            </div>

            <button
              type="button"
              onClick={() => dismiss(item.id)}
              aria-label="Dismiss notification"
              className="rounded-sm p-1 text-[#E3D5BD]/80 hover:text-[#F7F1E6] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = React.useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
