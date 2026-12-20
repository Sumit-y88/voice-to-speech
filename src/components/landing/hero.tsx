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
    <section className="relative overflow-hidden border-b border-border py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-elevated px-3 py-1 text-xs font-medium text-muted mb-6">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Whisper Large V3 Turbo · LangChain · Background Jobs
          </div>

          <h1 className="text-4xl font-bold tracking-tighter text-foreground sm:text-5xl lg:text-6xl leading-[1.06]">
            Your Voice. Organized by AI.
          </h1>

          <p className="mt-5 text-base sm:text-lg text-muted leading-relaxed max-w-2xl mx-auto">
            Record or upload audio in any language. VoxNote transcribes with
            Whisper, converts Hinglish into clean English, extracts summaries and
            action items, and makes every conversation searchable.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/register" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <a href="#features" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Explore Features
              </Button>
            </a>
          </div>
        </motion.div>

        {/* Browser-framed shadcn Product Preview */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06, ease: "easeOut" }}
          className="mt-14 mx-auto max-w-5xl rounded-xl border border-border bg-surface shadow-[var(--shadow-card)] overflow-hidden"
        >
          {/* Minimal window bar */}
          <div className="flex items-center justify-between border-b border-border bg-surface-elevated/60 px-4 py-2.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
              <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
              <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
            </div>
            <span className="font-mono text-[11px] text-muted">
              voxnote.app/transcripts/sprint-sync
            </span>
            <Badge variant="success">AI Ready</Badge>
          </div>

          <div className="p-5 sm:p-7 bg-background">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-surface-elevated text-foreground">
                  <Mic className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Sprint Architecture &amp; Release Sync
                  </p>
                  <p className="text-xs text-muted">
                    14:22 · Hinglish / English · Interactive workspace preview
                  </p>
                </div>
              </div>
            </div>

            <Tabs defaultValue="summary" className="mt-5">
              <TabsList className="w-full sm:w-auto grid grid-cols-2 sm:inline-grid sm:grid-cols-4">
                <TabsTrigger value="transcript">
                  <FileText className="h-3.5 w-3.5" />
                  Transcript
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
                  AI Chat
                </TabsTrigger>
              </TabsList>

              <TabsContent value="transcript" className="mt-4">
                <div className="space-y-3 rounded-lg border border-border bg-surface p-4 text-sm">
                  <p className="text-foreground leading-relaxed">
                    <span className="font-mono text-xs text-muted mr-2">
                      00:12
                    </span>
                    Kal release se pehle Zod validation schemas finalize karne
                    hain so API routes clean rahein.
                  </p>
                  <p className="text-foreground leading-relaxed">
                    <span className="font-mono text-xs text-muted mr-2">
                      00:34
                    </span>
                    Agreed—Rahul will finish the validation schemas by Friday
                    and we&apos;ll run the full test suite on Monday.
                  </p>
                </div>
              </TabsContent>

              <TabsContent value="summary" className="mt-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-lg border border-border bg-surface p-4 space-y-2">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-muted">
                      Executive Summary
                    </p>
                    <p className="text-sm text-foreground leading-relaxed">
                      The team aligned on completing Zod validation schemas
                      before the release and scheduling full integration testing
                      for Monday.
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-surface p-4 space-y-2">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-muted">
                      Action Items
                    </p>
                    <ul className="space-y-2 text-xs sm:text-sm text-foreground">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>
                          Finalize Zod validation schemas{" "}
                          <span className="text-muted">(Rahul · Friday)</span>
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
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
                <div className="rounded-lg border border-border bg-surface p-4 space-y-2">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted">
                    Converted to Proper English
                  </p>
                  <p className="text-sm text-foreground leading-relaxed">
                    &ldquo;Before tomorrow&apos;s release, we need to finalize
                    the Zod validation schemas so the API routes remain clean.
                    Rahul will complete the validation schemas by Friday, and we
                    will run the full test suite on Monday.&rdquo;
                  </p>
                </div>
              </TabsContent>

              <TabsContent value="chat" className="mt-4">
                <div className="space-y-2.5 rounded-lg border border-border bg-surface p-4 text-xs sm:text-sm">
                  <div className="rounded-lg bg-primary text-primary-foreground p-3 ml-auto max-w-md">
                    What deadline was assigned to Rahul?
                  </div>
                  <div className="rounded-lg border border-border bg-background p-3 max-w-lg text-foreground">
                    Rahul was assigned to finish the Zod validation schemas by{" "}
                    <strong>Friday</strong>.
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
