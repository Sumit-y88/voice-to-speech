"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Star,
  Copy,
  Check,
  Download,
  Save,
  Sparkles,
  ListChecks,
  Send,
  Volume2,
  Clock,
  Globe,
  Trash2,
  Loader2,
  AlertCircle,
  RefreshCw,
  Wand2,
  ArrowUpLeft,
  RotateCcw,
  History,
  FileText,
  ChevronDown,
  ChevronUp,
  Eraser,
  Bot,
} from "lucide-react";
import type { ApiResponse, JobRecord, TranscriptRecord } from "@/types";
import { formatDuration, formatTimestamp, cn } from "@/lib/utils";
import {
  exportTranscriptAsDocx,
  exportTranscriptAsPdf,
  exportTranscriptAsTxt,
} from "@/lib/export/transcript-export";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DropdownMenu, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";

interface TranscriptWorkspaceProps {
  transcript: TranscriptRecord;
}

interface QaMessage {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTED_QUESTIONS = [
  "What are the key decisions made?",
  "List all deadlines and assignees mentioned.",
  "Summarize this conversation in 3 bullet points.",
];

export function TranscriptWorkspace({ transcript }: TranscriptWorkspaceProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [title, setTitle] = React.useState(transcript.title);
  const [text, setText] = React.useState(transcript.transcriptionText);
  const [lastSavedTitle, setLastSavedTitle] = React.useState(transcript.title);
  const [lastSavedText, setLastSavedText] = React.useState(
    transcript.transcriptionText
  );
  const [showOriginal, setShowOriginal] = React.useState(false);
  const [audioCollapsed, setAudioCollapsed] = React.useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [activeAiTab, setActiveAiTab] = React.useState("summary");

  const [isFavorite, setIsFavorite] = React.useState(transcript.isFavorite);
  const [summary, setSummary] = React.useState(transcript.summary);
  const [keyPoints, setKeyPoints] = React.useState(transcript.keyPoints);
  const [actionItems, setActionItems] = React.useState(transcript.actionItems);
  const [aiStatus, setAiStatus] = React.useState(transcript.aiStatus);
  const [aiError, setAiError] = React.useState(transcript.aiError ?? null);

  const [copied, setCopied] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isExportingDocx, setIsExportingDocx] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [isAnalyzing, setIsAnalyzing] = React.useState(false);
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const [question, setQuestion] = React.useState("");
  const [qaMessages, setQaMessages] = React.useState<QaMessage[]>([]);
  const [isAskingAi, setIsAskingAi] = React.useState(false);
  const [qaError, setQaError] = React.useState<string | null>(null);

  const [correctedText, setCorrectedText] = React.useState<string | null>(
    transcript.correctedText ?? null
  );
  const [correctionMode, setCorrectionMode] = React.useState<
    "english" | "same-language"
  >("english");
  const [isCorrecting, setIsCorrecting] = React.useState(false);
  const [correctError, setCorrectError] = React.useState<string | null>(null);
  const [copiedCorrected, setCopiedCorrected] = React.useState(false);

  const [analysisJob, setAnalysisJob] = React.useState<JobRecord | null>(null);
  const [correctionJob, setCorrectionJob] = React.useState<JobRecord | null>(
    null
  );
  const eventSourcesRef = React.useRef<EventSource[]>([]);

  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const [localAudioUrl, setLocalAudioUrl] = React.useState<string | null>(null);
  const localAudioUrlRef = React.useRef<string | null>(null);
  const [currentTime, setCurrentTime] = React.useState(0);

  React.useEffect(() => {
    return () => {
      if (localAudioUrlRef.current) {
        URL.revokeObjectURL(localAudioUrlRef.current);
      }
      eventSourcesRef.current.forEach((es) => es.close());
      eventSourcesRef.current = [];
    };
  }, []);

  const refreshTranscriptFromServer = React.useCallback(async () => {
    const res = await fetch(`/api/transcripts/${transcript.id}`);
    const payload = (await res.json()) as ApiResponse<TranscriptRecord>;
    if (res.ok && payload.success) {
      setSummary(payload.data.summary);
      setKeyPoints(payload.data.keyPoints);
      setActionItems(payload.data.actionItems);
      setAiStatus(payload.data.aiStatus);
      setAiError(payload.data.aiError ?? null);
      setCorrectedText(payload.data.correctedText ?? null);
      router.refresh();
    }
  }, [router, transcript.id]);

  const watchJobProgress = React.useCallback(
    (
      jobId: string,
      onJobUpdate: (job: JobRecord) => void,
      onFinished: (job: JobRecord) => void,
      onStreamError: () => void
    ) => {
      const es = new EventSource(`/api/jobs/${jobId}/stream`);
      eventSourcesRef.current.push(es);

      es.onmessage = (event) => {
        try {
          const job = JSON.parse(event.data) as JobRecord;
          onJobUpdate(job);
          if (job.status === "completed" || job.status === "failed") {
            es.close();
            onFinished(job);
          }
        } catch {
          // Ignore malformed event payloads
        }
      };

      es.onerror = () => {
        es.close();
        onStreamError();
      };
    },
    []
  );

  const isDirty = title !== lastSavedTitle || text !== lastSavedText;
  const isModifiedFromOriginal = text !== transcript.originalText;

  const persistEdits = React.useCallback(
    async (nextTitle: string, nextText: string, mode: "manual" | "auto") => {
      if (!nextText.trim()) return;
      setErrorMessage(null);
      setIsSaving(true);
      if (mode === "auto") {
        setStatusMessage("Autosaving...");
      }

      try {
        const safeTitle = nextTitle.trim() || "Untitled Transcript";
        const res = await fetch(`/api/transcripts/${transcript.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: safeTitle,
            transcriptionText: nextText,
          }),
        });

        const payload = (await res.json()) as ApiResponse<TranscriptRecord>;
        if (!res.ok || !payload.success) {
          setErrorMessage(
            !payload.success
              ? payload.error.message
              : "Failed to save transcript changes."
          );
          setStatusMessage(null);
          return;
        }

        setLastSavedTitle(safeTitle);
        setLastSavedText(nextText);
        setStatusMessage(mode === "auto" ? "Autosaved" : "Saved");
        if (mode === "manual") {
          toast.success("Transcript saved");
        }
        router.refresh();
      } catch {
        setErrorMessage("Network error while saving changes.");
        setStatusMessage(null);
      } finally {
        setIsSaving(false);
      }
    },
    [router, toast, transcript.id]
  );

  React.useEffect(() => {
    if (!isDirty || !text.trim()) return;
    const timer = setTimeout(() => {
      void persistEdits(title, text, "auto");
    }, 1500);
    return () => clearTimeout(timer);
  }, [isDirty, title, text, persistEdits]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Transcript copied to clipboard");
    setTimeout(() => setCopied(false), 1800);
  };

  const buildExportPayload = () => ({
    title: title.trim() || "Untitled Transcript",
    language: transcript.language,
    duration: transcript.duration,
    createdAt: transcript.createdAt,
    transcriptionText: text,
    correctedText,
    summary,
    keyPoints,
    actionItems,
  });

  const handleDownloadTxt = () => {
    exportTranscriptAsTxt(buildExportPayload());
    toast.info("Exported TXT file");
  };

  const handleDownloadPdf = () => {
    exportTranscriptAsPdf(buildExportPayload());
    toast.info("Exported PDF document");
  };

  const handleDownloadDocx = async () => {
    setIsExportingDocx(true);
    try {
      await exportTranscriptAsDocx(buildExportPayload());
      toast.info("Exported Word (.docx) document");
    } finally {
      setIsExportingDocx(false);
    }
  };

  const handleRestoreOriginal = () => {
    setText(transcript.originalText);
    setShowOriginal(false);
    setStatusMessage("Restored original (autosaving...)");
    toast.info("Restored original transcription");
  };

  const handleAttachLocalAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (localAudioUrlRef.current) {
      URL.revokeObjectURL(localAudioUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    localAudioUrlRef.current = url;
    setLocalAudioUrl(url);
  };

  const handleJumpToTimestamp = (seconds: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = seconds;
    void audioRef.current.play().catch(() => {});
  };

  const handleToggleFavorite = async () => {
    const nextFavorite = !isFavorite;
    setIsFavorite(nextFavorite);
    setErrorMessage(null);

    try {
      const res = await fetch(`/api/transcripts/${transcript.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFavorite: nextFavorite }),
      });

      const payload = (await res.json()) as ApiResponse<TranscriptRecord>;
      if (!res.ok || !payload.success) {
        setIsFavorite(!nextFavorite);
        setErrorMessage(
          !payload.success
            ? payload.error.message
            : "Failed to update favorite status."
        );
        return;
      }

      toast.success(
        nextFavorite ? "Added to Favorites" : "Removed from Favorites"
      );
      router.refresh();
    } catch {
      setIsFavorite(!nextFavorite);
      setErrorMessage("Network error while updating favorite status.");
    }
  };

  const handleDelete = async () => {
    setErrorMessage(null);
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/transcripts/${transcript.id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        setErrorMessage("Unable to delete transcript.");
        setIsDeleting(false);
        return;
      }

      toast.success("Transcript deleted");
      setDeleteDialogOpen(false);
      router.push("/dashboard/transcripts");
      router.refresh();
    } catch {
      setErrorMessage("Network error while deleting transcript.");
      setIsDeleting(false);
    }
  };

  const handleRunAnalysis = async () => {
    setAiError(null);
    setIsAnalyzing(true);
    setAiStatus("processing");
    setAnalysisJob(null);

    try {
      const res = await fetch(`/api/transcripts/${transcript.id}/analyze`, {
        method: "POST",
      });

      const payload = (await res.json()) as ApiResponse<{ job: JobRecord }>;
      if (!res.ok || !payload.success) {
        setAiStatus("failed");
        setAiError(
          !payload.success ? payload.error.message : "AI analysis failed."
        );
        setIsAnalyzing(false);
        return;
      }

      setAnalysisJob(payload.data.job);
      watchJobProgress(
        payload.data.job.id,
        (job) => setAnalysisJob(job),
        async (job) => {
          if (job.status === "completed") {
            await refreshTranscriptFromServer();
            toast.success("AI analysis completed");
          } else {
            setAiStatus("failed");
            setAiError(job.error ?? "AI analysis failed.");
          }
          setIsAnalyzing(false);
        },
        () => {
          setIsAnalyzing(false);
          setAiError("Lost connection to progress stream. Refresh to check status.");
        }
      );
    } catch {
      setAiStatus("failed");
      setAiError("Network error while queuing AI analysis.");
      setIsAnalyzing(false);
    }
  };

  const submitQuestion = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || isAskingAi) return;

    setQaError(null);
    const historyToSend = qaMessages.slice(-6);
    setQaMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setQuestion("");
    setIsAskingAi(true);

    try {
      const res = await fetch(`/api/transcripts/${transcript.id}/qa`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: trimmed,
          history: historyToSend,
        }),
      });

      const payload = (await res.json()) as ApiResponse<{ answer: string }>;
      if (!res.ok || !payload.success) {
        setQaError(
          !payload.success
            ? payload.error.message
            : "Unable to get an answer right now."
        );
        return;
      }

      setQaMessages((prev) => [
        ...prev,
        { role: "assistant", content: payload.data.answer },
      ]);
    } catch {
      setQaError("Network error while asking AI.");
    } finally {
      setIsAskingAi(false);
    }
  };

  const handleAskAi = (e: React.FormEvent) => {
    e.preventDefault();
    void submitQuestion(question);
  };

  const handleGenerateCorrected = async () => {
    setCorrectError(null);
    setIsCorrecting(true);
    setCorrectionJob(null);

    try {
      const res = await fetch(`/api/transcripts/${transcript.id}/correct`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: correctionMode }),
      });

      const payload = (await res.json()) as ApiResponse<{ job: JobRecord }>;
      if (!res.ok || !payload.success) {
        setCorrectError(
          !payload.success
            ? payload.error.message
            : "Unable to generate corrected alternative."
        );
        setIsCorrecting(false);
        return;
      }

      setCorrectionJob(payload.data.job);
      watchJobProgress(
        payload.data.job.id,
        (job) => setCorrectionJob(job),
        async (job) => {
          if (job.status === "completed") {
            await refreshTranscriptFromServer();
            toast.success("Converted alternative ready");
          } else {
            setCorrectError(
              job.error ?? "Unable to generate corrected alternative."
            );
          }
          setIsCorrecting(false);
        },
        () => {
          setIsCorrecting(false);
          setCorrectError(
            "Lost connection to progress stream. Refresh to check status."
          );
        }
      );
    } catch {
      setCorrectError("Network error while queuing grammar correction.");
      setIsCorrecting(false);
    }
  };

  const handleCopyCorrected = async () => {
    if (!correctedText) return;
    await navigator.clipboard.writeText(correctedText);
    setCopiedCorrected(true);
    toast.success("Corrected text copied");
    setTimeout(() => setCopiedCorrected(false), 1800);
  };

  const handleApplyCorrected = () => {
    if (!correctedText) return;
    setText(correctedText);
    setStatusMessage("Applied corrected text (autosaving...)");
    toast.info("Applied corrected text to editor");
  };

  return (
    <div className="space-y-6">
      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-sm border border-danger/35 bg-danger/10 p-3.5 text-sm text-danger"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Top Workspace Header */}
      <div className="flex flex-col gap-3 border-b border-border pb-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-label="Transcript title"
            className="font-display text-2xl sm:text-3xl font-semibold tracking-tight bg-transparent border-transparent hover:border-faded-tan focus-visible:bg-ivory px-2 -ml-2 max-w-2xl"
          />

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleToggleFavorite}
              aria-label="Toggle favorite"
            >
              <Star
                className={cn(
                  "h-3.5 w-3.5",
                  isFavorite && "fill-vintage-burgundy text-vintage-burgundy"
                )}
              />
              {isFavorite ? "Starred" : "Favorite"}
            </Button>

            <Button variant="outline" size="sm" onClick={handleCopy}>
              {copied ? (
                <Check className="h-3.5 w-3.5 text-muted-olive" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copied ? "Copied" : "Copy"}
            </Button>

            <DropdownMenu
              trigger={
                <Button variant="outline" size="sm" disabled={isExportingDocx}>
                  {isExportingDocx ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  Export
                  <ChevronDown className="h-3.5 w-3.5 text-muted" />
                </Button>
              }
            >
              <DropdownMenuItem onClick={handleDownloadTxt}>
                <FileText className="h-3.5 w-3.5 text-muted" />
                Export as TXT
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleDownloadPdf}>
                <FileText className="h-3.5 w-3.5 text-muted" />
                Export as PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleDownloadDocx}>
                <FileText className="h-3.5 w-3.5 text-muted" />
                Export as Word (.docx)
              </DropdownMenuItem>
            </DropdownMenu>

            <Button
              size="sm"
              disabled={isSaving || !isDirty}
              onClick={() => void persistEdits(title, text, "manual")}
            >
              {isSaving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              {isSaving ? "Saving..." : isDirty ? "Save Changes" : "Saved"}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDeleteDialogOpen(true)}
              aria-label="Delete transcript"
              className="text-danger hover:text-danger hover:bg-danger/10"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted">
          <Badge variant="secondary" className="gap-1">
            <Globe className="h-3 w-3" />
            {transcript.language.toUpperCase()}
          </Badge>
          <Badge variant="secondary" className="gap-1">
            <Clock className="h-3 w-3" />
            {formatDuration(transcript.duration)}
          </Badge>
          <Badge
            variant={
              aiStatus === "completed"
                ? "success"
                : aiStatus === "failed"
                ? "danger"
                : aiStatus === "processing"
                ? "default"
                : "secondary"
            }
          >
            {aiStatus === "completed"
              ? "AI Insights Ready"
              : aiStatus === "processing"
              ? "AI Processing..."
              : aiStatus === "failed"
              ? "AI Failed"
              : "AI Not Run"}
          </Badge>
          {isModifiedFromOriginal && <Badge variant="warning">Edited</Badge>}
          {statusMessage && (
            <span className="text-muted-olive font-medium">{statusMessage}</span>
          )}
        </div>
      </div>

      {/* Collapsible Audio Bar */}
      <Card className="p-4 bg-surface/85">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-subtle text-accent">
              <Volume2 className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {transcript.originalFileName ?? "Audio Recording"}
              </p>
              <p className="text-xs text-muted truncate">
                {localAudioUrl
                  ? "Click any timestamp below to jump playback."
                  : "Attach local audio to sync playback with timestamps."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <label className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-elevated px-3 py-1.5 text-xs font-medium text-foreground hover:border-border-strong cursor-pointer">
              <span>{localAudioUrl ? "Change Audio" : "Load Audio"}</span>
              <input
                type="file"
                accept="audio/*,video/webm"
                className="sr-only"
                onChange={handleAttachLocalAudio}
              />
            </label>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setAudioCollapsed((p) => !p)}
              aria-label={audioCollapsed ? "Expand audio player" : "Collapse audio player"}
            >
              {audioCollapsed ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronUp className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        {!audioCollapsed && localAudioUrl && (
          <audio
            ref={audioRef}
            controls
            src={localAudioUrl}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            className="w-full h-10 mt-3"
          />
        )}
      </Card>

      {/* Main Split Workspace */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Left: Transcript Editor & Timestamps */}
        <div className="lg:col-span-7 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
              <CardTitle>Transcript Editor</CardTitle>
              {isModifiedFromOriginal && (
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowOriginal((prev) => !prev)}
                  >
                    <History className="h-3.5 w-3.5" />
                    {showOriginal ? "Hide Original" : "View Original"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRestoreOriginal}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Restore
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={12}
                className="leading-relaxed text-foreground min-h-[280px] text-sm"
              />

              {showOriginal && (
                <div className="rounded-xl border border-border bg-background/70 p-4 space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                    Original Raw Transcription (Preserved)
                  </p>
                  <p className="text-sm text-muted leading-relaxed whitespace-pre-wrap">
                    {transcript.originalText}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Timestamps</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 max-h-[340px] overflow-y-auto">
              {transcript.segments.length === 0 ? (
                <p className="text-xs text-muted">
                  No timestamp segments available for this transcript.
                </p>
              ) : (
                transcript.segments.map((seg) => {
                  const isActive =
                    localAudioUrl !== null &&
                    currentTime >= seg.start &&
                    currentTime <= seg.end;
                  return (
                    <button
                      key={seg.id}
                      type="button"
                      onClick={() => handleJumpToTimestamp(seg.start)}
                      className={cn(
                        "w-full text-left flex items-start gap-3 rounded-xl border p-3 text-sm transition-colors",
                        localAudioUrl
                          ? "cursor-pointer hover:border-accent/40"
                          : "cursor-default",
                        isActive
                          ? "border-accent bg-accent-subtle/40"
                          : "border-border/70 bg-background/60"
                      )}
                    >
                      <span className="font-mono text-xs text-accent shrink-0 mt-0.5">
                        {formatTimestamp(seg.start)}
                      </span>
                      <div className="space-y-1">
                        {seg.speaker && (
                          <Badge variant="secondary" className="text-[10px]">
                            {seg.speaker}
                          </Badge>
                        )}
                        <p className="text-foreground leading-relaxed text-xs sm:text-sm">
                          {seg.text}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: Tabbed AI Insights & Assistant */}
        <div className="lg:col-span-5 lg:sticky lg:top-20">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3 border-b border-border">
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-accent" />
                AI Workspace
              </CardTitle>
              <Button
                size="sm"
                variant={aiStatus === "completed" ? "outline" : "default"}
                disabled={isAnalyzing}
                onClick={handleRunAnalysis}
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Analyzing...
                  </>
                ) : aiStatus === "failed" ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5" />
                    Retry AI
                  </>
                ) : aiStatus === "completed" ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5" />
                    Re-run
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    Run Analysis
                  </>
                )}
              </Button>
            </CardHeader>

            <CardContent className="pt-4 space-y-4">
              {isAnalyzing && analysisJob && (
                <div className="rounded-xl border border-accent/30 bg-accent-subtle/40 p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-foreground font-medium">
                      {analysisJob.stage}
                    </span>
                    <span className="font-mono text-accent">
                      {analysisJob.progress}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-surface overflow-hidden">
                    <div
                      className="h-full bg-accent transition-all duration-300"
                      style={{ width: `${analysisJob.progress}%` }}
                    />
                  </div>
                </div>
              )}

              {aiError && (
                <div className="flex items-start gap-2 rounded-sm border border-danger/35 bg-danger/10 p-3 text-xs text-danger">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{aiError}</span>
                </div>
              )}

              <Tabs value={activeAiTab} onValueChange={setActiveAiTab}>
                <TabsList className="w-full grid grid-cols-2 sm:grid-cols-4 gap-1">
                  <TabsTrigger value="summary">Summary</TabsTrigger>
                  <TabsTrigger value="actions">Actions</TabsTrigger>
                  <TabsTrigger value="english">English</TabsTrigger>
                  <TabsTrigger value="chat">AI Chat</TabsTrigger>
                </TabsList>

                {/* Tab 1: Summary & Topics */}
                <TabsContent value="summary" className="space-y-4">
                  {summary ? (
                    <>
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                          Executive Summary
                        </p>
                        <p className="text-sm text-foreground leading-relaxed">
                          {summary.shortSummary}
                        </p>
                      </div>

                      <div className="space-y-1.5 border-t border-border pt-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                          Detailed Breakdown
                        </p>
                        <p className="text-xs text-muted leading-relaxed">
                          {summary.detailedSummary}
                        </p>
                      </div>

                      {summary.mainTopics.length > 0 && (
                        <div className="space-y-2 border-t border-border pt-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                            Topics
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {summary.mainTopics.map((topic) => (
                              <Badge key={topic} variant="secondary">
                                {topic}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="rounded-xl border border-dashed border-border p-6 text-center space-y-2">
                      <Sparkles className="h-5 w-5 text-accent mx-auto" />
                      <p className="text-xs text-muted">
                        Click <strong>Run Analysis</strong> above to generate an
                        executive summary, key points, and action items.
                      </p>
                    </div>
                  )}
                </TabsContent>

                {/* Tab 2: Key Points & Action Items */}
                <TabsContent value="actions" className="space-y-5">
                  <div className="space-y-2.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      Key Points
                    </p>
                    {keyPoints.length === 0 ? (
                      <p className="text-xs text-muted">
                        No key points extracted yet.
                      </p>
                    ) : (
                      <ul className="space-y-2">
                        {keyPoints.map((kp) => (
                          <li
                            key={kp.title}
                            className="rounded-xl border border-border/70 bg-background/50 p-3 text-xs space-y-0.5"
                          >
                            <p className="font-semibold text-foreground">
                              {kp.title}
                            </p>
                            <p className="text-muted leading-relaxed">
                              {kp.description}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="space-y-2.5 border-t border-border pt-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted flex items-center gap-1.5">
                      <ListChecks className="h-3.5 w-3.5 text-muted-olive" />
                      Action Items
                    </p>
                    {actionItems.length === 0 ? (
                      <p className="text-xs text-muted">
                        No action items extracted yet.
                      </p>
                    ) : (
                      <ul className="space-y-2">
                        {actionItems.map((item, idx) => (
                          <li
                            key={idx}
                            className="rounded-xl border border-border/70 bg-background/50 p-3 text-xs space-y-1.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-medium text-foreground">
                                {item.task}
                              </p>
                              {item.priority && (
                                <Badge
                                  variant={
                                    item.priority === "high"
                                      ? "danger"
                                      : item.priority === "medium"
                                      ? "warning"
                                      : "secondary"
                                  }
                                >
                                  {item.priority}
                                </Badge>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-2 text-[11px] text-muted">
                              <span>
                                Assignee: {item.assignee ?? "Unassigned"}
                              </span>
                              <span>·</span>
                              <span>
                                Deadline: {item.deadline ?? "Not specified"}
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </TabsContent>

                {/* Tab 3: Hinglish / Proper English Alternative */}
                <TabsContent value="english" className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <select
                      value={correctionMode}
                      onChange={(e) =>
                        setCorrectionMode(
                          e.target.value as "english" | "same-language"
                        )
                      }
                      disabled={isCorrecting}
                      aria-label="Correction mode"
                      className="h-8 rounded-lg border border-border bg-background px-2.5 text-xs text-foreground"
                    >
                      <option value="english">Convert to Proper English</option>
                      <option value="same-language">Fix Grammar (Original)</option>
                    </select>

                    <Button
                      size="sm"
                      disabled={isCorrecting}
                      onClick={handleGenerateCorrected}
                    >
                      {isCorrecting ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Converting...
                        </>
                      ) : (
                        <>
                          <Wand2 className="h-3.5 w-3.5" />
                          {correctedText
                            ? "Regenerate"
                            : correctionMode === "english"
                            ? "Convert"
                            : "Fix Grammar"}
                        </>
                      )}
                    </Button>
                  </div>

                  {isCorrecting && correctionJob && (
                    <div className="rounded-xl border border-accent/30 bg-accent-subtle/40 p-3 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-foreground font-medium">
                          {correctionJob.stage}
                        </span>
                        <span className="font-mono text-accent">
                          {correctionJob.progress}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-surface overflow-hidden">
                        <div
                          className="h-full bg-accent transition-all duration-300"
                          style={{ width: `${correctionJob.progress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {correctError && (
                    <div className="flex items-start gap-2 rounded-sm border border-danger/35 bg-danger/10 p-3 text-xs text-danger">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{correctError}</span>
                    </div>
                  )}

                  {correctedText ? (
                    <div className="space-y-3">
                      <div className="rounded-xl border border-border bg-background/70 p-3.5 text-sm text-foreground leading-relaxed whitespace-pre-wrap max-h-[300px] overflow-y-auto">
                        {correctedText}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleCopyCorrected}
                        >
                          {copiedCorrected ? (
                            <Check className="h-3.5 w-3.5 text-muted-olive" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          {copiedCorrected ? "Copied" : "Copy"}
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={handleApplyCorrected}
                        >
                          <ArrowUpLeft className="h-3.5 w-3.5" />
                          Apply to Editor
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-muted py-2">
                      Convert Hinglish or spoken transcripts into clean,
                      grammatical English without losing your original text.
                    </p>
                  )}
                </TabsContent>

                {/* Tab 4: Grounded AI Assistant Chat */}
                <TabsContent value="chat" className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-muted flex items-center gap-1.5">
                      <Bot className="h-3.5 w-3.5 text-accent" />
                      Grounded in this transcript
                    </span>
                    {qaMessages.length > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setQaMessages([]);
                          setQaError(null);
                        }}
                        className="h-7 px-2 text-xs"
                      >
                        <Eraser className="h-3 w-3" />
                        Clear chat
                      </Button>
                    )}
                  </div>

                  {qaMessages.length === 0 ? (
                    <div className="space-y-2 py-2">
                      <p className="text-xs text-muted">
                        Ask anything about this recording, or try a prompt:
                      </p>
                      <div className="flex flex-col gap-1.5">
                        {SUGGESTED_QUESTIONS.map((q) => (
                          <button
                            key={q}
                            type="button"
                            onClick={() => void submitQuestion(q)}
                            className="text-left rounded-xl border border-border bg-background/60 px-3 py-2 text-xs text-foreground hover:border-accent/40 hover:bg-accent-subtle/30 transition-colors cursor-pointer"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                      {qaMessages.map((msg, idx) => (
                        <div
                          key={idx}
                          className={cn(
                            "rounded-xl p-3 text-xs leading-relaxed",
                            msg.role === "user"
                              ? "bg-primary text-primary-foreground ml-8"
                              : "bg-background/80 border border-border text-foreground mr-6"
                          )}
                        >
                          <p className="text-[10px] font-semibold uppercase tracking-wider opacity-75 mb-1">
                            {msg.role === "user" ? "You" : "VoxNote AI"}
                          </p>
                          <p className="whitespace-pre-wrap">{msg.content}</p>
                        </div>
                      ))}
                      {isAskingAi && (
                        <div className="flex items-center gap-2 text-xs text-muted p-2">
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
                          <span>Reading transcript...</span>
                        </div>
                      )}
                    </div>
                  )}

                  {qaError && (
                    <p className="rounded-sm border border-danger/35 bg-danger/10 p-2.5 text-xs text-danger">
                      {qaError}
                    </p>
                  )}

                  <form onSubmit={handleAskAi} className="flex gap-2 pt-1">
                    <Input
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      disabled={isAskingAi}
                      placeholder="Ask a question about this transcript..."
                      className="text-xs h-9"
                    />
                    <Button
                      type="submit"
                      size="icon"
                      disabled={isAskingAi || !question.trim()}
                      aria-label="Ask AI"
                    >
                      {isAskingAi ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Delete transcript?"
        description="This permanently removes the transcript and its AI insights from your workspace."
      >
        <div className="flex justify-end gap-2.5 pt-2">
          <Button
            variant="outline"
            onClick={() => setDeleteDialogOpen(false)}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete"
            )}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
