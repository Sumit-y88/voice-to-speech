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
    folio: "Note I",
    icon: Mic,
    title: "Tactile Microphone Desk",
    description:
      "Capture audio with pause, resume, live timer, and subtle waveform feedback directly inside a quiet paper workspace.",
  },
  {
    folio: "Note II",
    icon: Upload,
    title: "Validated Audio Uploads",
    description:
      "Bring in MP3, WAV, M4A, WebM, or OGG recordings with client and server magic-byte signature verification.",
  },
  {
    folio: "Note III",
    icon: Wand2,
    title: "Hinglish → Proper English",
    description:
      "Convert code-mixed Hindi/Hinglish speech into clean, well-formed English while preserving your original draft.",
  },
  {
    folio: "Note IV",
    icon: ListChecks,
    title: "Key Points & Action Items",
    description:
      "Extract tasks, assignees, and deadlines with strict grounding so unstated details are never invented.",
  },
  {
    folio: "Note V",
    icon: MessageSquare,
    title: "Grounded Page Q&A",
    description:
      "Converse with any transcript and receive answers anchored strictly in the recorded manuscript.",
  },
  {
    folio: "Note VI",
    icon: Search,
    title: "Archive, Filters & Export",
    description:
      "Edit with autosave, filter by date or language, star favorites, and export to TXT, PDF, or Word (.docx).",
  },
];

const steps = [
  {
    step: "I",
    title: "Speak, Upload, or Dictate",
    description:
      "Press the wax-seal microphone, drop an audio file, or stream live text onto your ruled page.",
  },
  {
    step: "II",
    title: "Transcribe with Whisper",
    description:
      "Groq Whisper Large V3 Turbo sets spoken words into accurate, timestamped, multilingual prose.",
  },
  {
    step: "III",
    title: "Distill with LangChain",
    description:
      "Background jobs stream live progress as they compose summaries, key points, and action items.",
  },
];

const aiCapabilities = [
  {
    title: "Structured Zod Outputs",
    description:
      "Every summary, key point, and action item is checked against strict schemas before it reaches paper.",
  },
  {
    title: "Background Queue + SSE",
    description:
      "Long-running AI analysis runs asynchronously with calm, live progress indicators.",
  },
  {
    title: "Long-Transcript RAG",
    description:
      "TF-IDF cosine-similarity chunk retrieval keeps Q&A sharp across lengthy recordings.",
  },
];

const useCases = [
  {
    icon: Briefcase,
    title: "Meetings",
    description:
      "Turn standups and reviews into crisp minutes with explicit owners and dates.",
  },
  {
    icon: GraduationCap,
    title: "Lectures",
    description:
      "Capture long seminars and revisit structured takeaways and timestamped passages.",
  },
  {
    icon: Users,
    title: "Interviews",
    description:
      "Preserve candid conversations and recall exact quotes and insights in seconds.",
  },
  {
    icon: StickyNote,
    title: "Personal Folios",
    description:
      "Speak naturally in English or Hinglish and let fleeting ideas settle into ink.",
  },
];

export function LandingFeatures() {
  return (
    <>
      <section id="features" className="py-16 sm:py-20 border-b border-faded-tan">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-vintage-burgundy block mb-2">
              II · Instruments
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
              Everything you need to move from voice to ink
            </h2>
            <p className="mt-3 text-muted text-sm sm:text-base leading-relaxed">
              An unhurried, literary workspace—backed by fast speech-to-text and
              reliable LangChain pipelines.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card
                  key={feature.title}
                  className={`transition-all duration-150 hover:-translate-y-0.5 flex flex-col justify-between ${
                    index % 2 === 1 ? "bg-paper-light/60" : "bg-ivory"
                  }`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-vintage-burgundy">
                        {feature.folio}
                      </span>
                      <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-antique-cream border border-faded-tan text-foreground">
                        <Icon className="h-4 w-4" />
                      </div>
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

      <section id="how-it-works" className="py-16 sm:py-20 border-b border-faded-tan">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted block mb-2">
              III · Process
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
              How VoxNote preserves a thought
            </h2>
            <p className="mt-3 text-muted text-sm sm:text-base">
              Three quiet steps from microphone capture to lasting manuscript.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map((item) => (
              <div
                key={item.step}
                className="rounded-sm border border-faded-tan bg-ivory p-6 shadow-[var(--shadow-card)]"
              >
                <span className="font-mono text-xs font-bold tracking-[0.16em] text-vintage-burgundy">
                  CHAPTER {item.step}
                </span>
                <h3 className="mt-2 font-display text-2xl font-semibold text-foreground">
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

      <section id="ai-capabilities" className="py-16 sm:py-20 border-b border-faded-tan">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="rounded-sm border border-faded-tan bg-ivory p-6 sm:p-10 shadow-[var(--shadow-card)] grid gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 space-y-3">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-vintage-burgundy">
                <Cpu className="h-3.5 w-3.5" />
                IV · Craftsmanship
              </div>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground">
                Reliable AI, bound with care
              </h2>
              <p className="text-sm text-muted leading-relaxed">
                Beneath the cotton paper sits LangChain.js, strict Zod schemas,
                and an asynchronous job queue with live Server-Sent Events.
              </p>
            </div>

            <div className="lg:col-span-7 grid gap-4 sm:grid-cols-3">
              {aiCapabilities.map((cap) => (
                <div
                  key={cap.title}
                  className="rounded-sm border border-faded-tan/80 bg-paper-light/60 p-4 space-y-2"
                >
                  <Sparkles className="h-4 w-4 text-muted-olive" />
                  <h3 className="font-display text-lg font-semibold text-foreground leading-snug">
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

      <section id="use-cases" className="py-16 sm:py-20 border-b border-faded-tan">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted block mb-2">
              V · Archive
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
              Made for thoughtful conversations
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {useCases.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} className="bg-ivory">
                  <CardHeader className="pb-2">
                    <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-sm bg-antique-cream border border-faded-tan text-vintage-burgundy">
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
