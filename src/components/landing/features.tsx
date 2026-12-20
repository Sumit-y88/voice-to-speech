import {
  Mic,
  Upload,
  Sparkles,
  MessageSquare,
  ListChecks,
  Search,
  Briefcase,
  GraduationCap,
  Users,
  StickyNote,
  Wand2,
  Cpu,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    icon: Mic,
    title: "Studio Microphone Recording",
    description:
      "Capture audio with pause, resume, live timer, and real-time microphone waveform feedback directly in your browser.",
  },
  {
    icon: Upload,
    title: "Validated Audio Uploads",
    description:
      "Drag and drop MP3, WAV, M4A, WebM, or OGG recordings with client and server magic-byte validation.",
  },
  {
    icon: Wand2,
    title: "Hinglish → Proper English",
    description:
      "Convert code-mixed Hindi/Hinglish or spoken notes into clean, grammatical English while preserving your original text.",
  },
  {
    icon: ListChecks,
    title: "Key Points & Action Items",
    description:
      "Extract tasks, assignees, and deadlines with strict grounding so missing details are never hallucinated.",
  },
  {
    icon: MessageSquare,
    title: "Grounded AI Chat",
    description:
      "Ask questions about any transcript and receive answers strictly grounded in the conversation.",
  },
  {
    icon: Search,
    title: "Search, Filters & Exports",
    description:
      "Edit with autosave, filter by date or language, star favorites, and export to TXT, PDF, or Word (.docx).",
  },
];

const steps = [
  {
    step: "01",
    title: "Record, Upload, or Dictate",
    description:
      "Start a live microphone session, drop an audio file, or stream text with live dictation.",
  },
  {
    step: "02",
    title: "Transcribe with Whisper",
    description:
      "Groq Whisper Large V3 Turbo converts speech into accurate, timestamped, multilingual text.",
  },
  {
    step: "03",
    title: "Analyze & Query with LangChain",
    description:
      "Background AI jobs stream live progress as they extract summaries, action items, and insights.",
  },
];

const aiCapabilities = [
  {
    title: "Structured Zod Outputs",
    description:
      "Every summary, key point, and action item is validated against strict Zod schemas.",
  },
  {
    title: "Background Job Queue + SSE",
    description:
      "Long-running AI analysis runs asynchronously with real-time progress bars.",
  },
  {
    title: "Long-Transcript RAG",
    description:
      "Automatic TF-IDF cosine-similarity chunk retrieval scales Q&A to long recordings.",
  },
];

const useCases = [
  {
    icon: Briefcase,
    title: "Meetings",
    description:
      "Turn standups and architecture reviews into searchable notes with clear owner assignments.",
  },
  {
    icon: GraduationCap,
    title: "Lectures",
    description:
      "Capture long classes and review structured summaries, topics, and timestamped moments.",
  },
  {
    icon: Users,
    title: "Interviews",
    description:
      "Transcribe candidate or user interviews and ask AI for exact quotes and takeaways.",
  },
  {
    icon: StickyNote,
    title: "Personal Notes",
    description:
      "Speak naturally in English or Hinglish and convert messy thoughts into polished writing.",
  },
];

export function LandingFeatures() {
  return (
    <>
      <section id="features" className="py-20 border-b border-border/70">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
              Everything you need to move from voice to clarity
            </h2>
            <p className="mt-3 text-muted text-sm sm:text-base">
              Built like a modern productivity workspace—fast, distraction-free,
              and backed by real AI pipelines.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card
                  key={feature.title}
                  className="hover:border-border-strong transition-colors"
                >
                  <CardHeader>
                    <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-accent-subtle text-accent">
                      <Icon className="h-4 w-4" />
                    </div>
                    <CardTitle>{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted leading-relaxed">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section
        id="how-it-works"
        className="py-20 border-b border-border/70 bg-surface/40"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
              How VoxNote works
            </h2>
            <p className="mt-3 text-muted text-sm sm:text-base">
              Three clean steps from microphone capture to structured knowledge.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]"
              >
                <span className="font-mono text-xs font-semibold text-accent">
                  STEP {item.step}
                </span>
                <h3 className="mt-2 text-lg font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-muted leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="ai-capabilities" className="py-20 border-b border-border/70">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="rounded-2xl border border-border bg-surface p-8 sm:p-10 grid gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent">
                <Cpu className="h-4 w-4" />
                AI Engineering
              </div>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                Reliable AI, not fragile prompts
              </h2>
              <p className="text-sm text-muted leading-relaxed">
                Powered by LangChain.js, structured Zod schemas, and a
                background job queue with live Server-Sent Events.
              </p>
            </div>

            <div className="lg:col-span-7 grid gap-4 sm:grid-cols-3">
              {aiCapabilities.map((cap) => (
                <div
                  key={cap.title}
                  className="rounded-xl border border-border bg-background/70 p-4 space-y-1.5"
                >
                  <Sparkles className="h-4 w-4 text-accent" />
                  <h3 className="text-sm font-semibold text-foreground">
                    {cap.title}
                  </h3>
                  <p className="text-xs text-muted leading-relaxed">
                    {cap.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="use-cases" className="py-20 border-b border-border/70">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
              Built for real-world conversations
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {useCases.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title}>
                  <CardHeader>
                    <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-surface-elevated border border-border text-foreground">
                      <Icon className="h-4 w-4" />
                    </div>
                    <CardTitle>{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs sm:text-sm text-muted leading-relaxed">
                      {item.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
