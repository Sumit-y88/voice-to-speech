import type { Metadata } from "next";
import { Cormorant_Garamond, Courier_Prime, Inter } from "next/font/google";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { MotionProvider } from "@/components/providers/motion-provider";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const courierPrime = Courier_Prime({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-courier-prime",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "VoxNote — Speak naturally. Let the ink remember.",
    template: "%s | VoxNote",
  },
  description:
    "A vintage editorial AI voice workspace. Record, transcribe, summarize, extract action items, and converse with your spoken thoughts preserved in ink.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`light h-full antialiased ${cormorant.variable} ${inter.variable} ${courierPrime.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-full desk-surface text-foreground flex flex-col selection:bg-antique-cream selection:text-foreground">
        <MotionProvider>
          <ThemeProvider>
            <ToastProvider>{children}</ToastProvider>
          </ThemeProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
