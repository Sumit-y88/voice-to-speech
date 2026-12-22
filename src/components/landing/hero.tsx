"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  Mic,
  Sparkles,
  FileText,
  CheckCircle2,
  Wand2,
  MessageSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function LandingHero() {
  return (
    <section className="relative pt-14 pb-16 sm:pt-20 sm:pb-24 border-b border-faded-tan">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-block text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-vintage-burgundy mb-3">
            I · Writing Desk · Folio Edition
          </span>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[58px] font-semibold tracking-[-0.015em] text-foreground leading-[1.06] text-balance">
            Your thoughts, preserved in ink.
          </h1>

          <p className="mt-4 text-sm sm:text-base text-muted leading-relaxed max-w-2xl mx-auto text-pretty">
            Speak naturally in English, Hindi, or Hinglish. VoxNote transcribes
            every word onto a quiet typewriter page, polishes phrasing, extracts
            summaries and action items, and keeps your archive searchable.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/register" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto">
                Begin Writing
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <a href="#features" className="w-full sm:w-auto">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                Explore the Desk
              </Button>
            </a>
          </div>
        </motion.div>

        {/* Stacked Vintage Ivory Journal Page Preview */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.06, ease: [0.2, 0, 0, 1] }}
          className="mt-12 sm:mt-16 mx-auto max-w-4xl paper-stack"
        >
          <article className="relative z-10 rounded-sm border border-faded-tan bg-ivory p-5 sm:p-8 shadow-[var(--shadow-card)]">
            {/* Journal page header */}
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-faded-tan pb-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-xs text-muted tabular-nums">
                  Dec 22, 2026
                </span>
                <span className="text-faded-tan" aria-hidden="true">·</span>
                <Badge variant="success">
                  <span className="h-1.5 w-1.5 rounded-full bg-muted-olive" />
                  Ready for Ink
                </Badge>
              </div>
              <span className="font-mono text-xs text-muted tabular-nums">
                Page IV · Folio 12
              </span>
            </header>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-parchment border border-faded-tan text-vintage-burgundy shrink-0">
                  <Mic className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-display text-lg sm:text-xl font-semibold text-foreground leading-tight">
                    Sprint Architecture &amp; Release Sync
                  </p>
                  <p className="font-mono text-[11px] text-muted tabular-nums">
                    14:22 · Hinglish / English · Courier Prime
                  </p>
                </div>
              </div>
            </div>

            <Tabs defaultValue="transcript" className="mt-6">
              <TabsList className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex gap-1">
                <TabsTrigger value="transcript">
                  <FileText className="h-3.5 w-3.5" />
                  Manuscript
                </TabsTrigger>
                <TabsTrigger value="summary">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI Insights
                </TabsTrigger>
                <TabsTrigger value="english">
                  <Wand2 className="h-3.5 w-3.5" />
                  Proper English
                </TabsTrigger>
                <TabsTrigger value="chat">
                  <MessageSquare className="h-3.5 w-3.5" />
                  Ask the Page
                </TabsTrigger>
              </TabsList>

              <TabsContent value="transcript" className="mt-4">
                <div className="journal-lines min-h-[164px] rounded-sm border border-faded-tan/80 bg-paper-light/60 p-4 sm:p-5 font-mono text-[14px] sm:text-[15px] leading-[29px] text-foreground space-y-2">
                  <p>
                    <span className="text-xs text-muted mr-2">00:12</span>
                    Kal release se pehle Zod validation schemas finalize karne
                    hain so API routes clean rahein.
                  </p>
                  <p>
                    <span className="text-xs text-muted mr-2">00:34</span>
                    Agreed—Rahul will finish the validation schemas by Friday
                    and we&apos;ll run the full test suite on Monday.
                    <span className="ink-cursor" aria-hidden="true" />
                  </p>
                </div>
              </TabsContent>

              <TabsContent value="summary" className="mt-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-sm border border-faded-tan/80 bg-paper-light/60 p-4 space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-vintage-burgundy">
                      Executive Summary
                    </p>
                    <p className="text-sm text-foreground leading-relaxed">
                      The team aligned on completing Zod validation schemas
                      before the release and scheduling full integration testing
                      for Monday.
                    </p>
                  </div>
                  <div className="rounded-sm border border-faded-tan/80 bg-paper-light/60 p-4 space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-olive">
                      Action Items
                    </p>
                    <ul className="space-y-2 text-xs sm:text-sm text-foreground">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-muted-olive shrink-0 mt-0.5" />
                        <span>
                          Finalize Zod validation schemas{" "}
                          <span className="text-muted">(Rahul · Friday)</span>
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-muted-olive shrink-0 mt-0.5" />
                        <span>
                          Run full test suite{" "}
                          <span className="text-muted">(Monday)</span>
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="english" className="mt-4">
                <div className="journal-lines rounded-sm border border-faded-tan/80 bg-paper-light/60 p-4 sm:p-5 space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-vintage-burgundy">
                    Converted to Proper English
                  </p>
                  <p className="font-mono text-[14px] sm:text-[15px] leading-[29px] text-foreground">
                    &ldquo;Before tomorrow&apos;s release, we need to finalize
                    the Zod validation schemas so the API routes remain clean.
                    Rahul will complete the validation schemas by Friday, and we
                    will run the full test suite on Monday.&rdquo;
                  </p>
                </div>
              </TabsContent>

              <TabsContent value="chat" className="mt-4">
                <div className="space-y-3 rounded-sm border border-faded-tan/80 bg-paper-light/60 p-4 text-sm">
                  <div className="rounded-sm bg-vintage-burgundy text-[#F7F1E6] p-3 ml-auto max-w-md">
                    What deadline was assigned to Rahul?
                  </div>
                  <div className="rounded-sm border border-faded-tan bg-ivory p-3 max-w-lg text-foreground">
                    Rahul was assigned to finish the Zod validation schemas by{" "}
                    <strong>Friday</strong>.
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-faded-tan pt-4 font-mono text-xs text-muted tabular-nums">
              <span>248 words · 1,412 characters · 14:22 duration</span>
              <span className="italic font-display text-sm text-foreground">
                “Speak naturally. Let the ink remember.”
              </span>
            </footer>
          </article>
        </motion.div>
      </div>
    </section>
  );
}
