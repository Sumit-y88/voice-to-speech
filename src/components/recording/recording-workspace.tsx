"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  Mic,
  Pause,
  Play,
  Square,
  Trash2,
  Upload,
  Sparkles,
  Volume2,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Copy,
  Check,
  Clock,
  Globe,
  Radio,
  BookmarkPlus,
  FileAudio,
  AudioLines,
} from "lucide-react";
import { formatDuration, formatTimestamp, cn } from "@/lib/utils";
import {
  MAX_AUDIO_FILE_SIZE_LABEL,
  validateAudioFile,
} from "@/lib/audio/audio-validation";
import { useAudioRecorder } from "@/hooks/use-audio-recorder";
import { useLiveSpeechRecognition } from "@/hooks/use-live-speech-recognition";
import type { ApiResponse, TranscriptRecord, TranscriptSegment } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";

type WorkspaceMode = "record" | "upload" | "live";
type TranscriptionJobState = "idle" | "uploading" | "processing" | "completed";

interface TranscriptionResultData {
  text: string;
  language: string;
  duration: number;
  segments: TranscriptSegment[];
}

const SIDE_BARS = [0.45, 0.78, 0.6, 1.0, 0.5, 0.82, 0.62];

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function RecordingWorkspace({
  initialMode = "record",
}: {
  initialMode?: WorkspaceMode;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [mode, setMode] = React.useState<WorkspaceMode>(initialMode);
  const recorder = useAudioRecorder();
  const liveSpeech = useLiveSpeechRecognition();
  const [diarize, setDiarize] = React.useState(false);
  const [liveLanguage, setLiveLanguage] = React.useState("en-IN");
  const [isSavingLive, setIsSavingLive] = React.useState(false);

  // Upload state
  const [uploadedFile, setUploadedFile] = React.useState<File | null>(null);
  const [uploadUrl, setUploadUrl] = React.useState<string | null>(null);
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);

  // Transcription API state
  const [language, setLanguage] = React.useState<string>("auto");
  const [jobState, setJobState] = React.useState<TranscriptionJobState>("idle");
  const [transcribeError, setTranscribeError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<TranscriptionResultData | null>(null);
  const [copied, setCopied] = React.useState(false);

  const uploadUrlRef = React.useRef<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const clearUpload = React.useCallback(() => {
    if (uploadUrlRef.current) {
      URL.revokeObjectURL(uploadUrlRef.current);
      uploadUrlRef.current = null;
    }
    setUploadUrl(null);
    setUploadedFile(null);
    setUploadError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  React.useEffect(() => {
    return () => {
      if (uploadUrlRef.current) {
        URL.revokeObjectURL(uploadUrlRef.current);
      }
    };
  }, []);

  const resetTranscriptionState = () => {
    setJobState("idle");
    setTranscribeError(null);
    setResult(null);
  };

  const handleModeSwitch = (nextMode: WorkspaceMode) => {
    if (nextMode === mode) return;
    recorder.cancelRecording();
    liveSpeech.reset();
    clearUpload();
    resetTranscriptionState();
    setMode(nextMode);
  };

  const processSelectedFile = (file: File) => {
    resetTranscriptionState();
    setUploadError(null);

    const validation = validateAudioFile(file);
    if (!validation.valid) {
      clearUpload();
      setUploadError(validation.error ?? "Invalid audio file.");
      return;
    }

    if (uploadUrlRef.current) {
      URL.revokeObjectURL(uploadUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    uploadUrlRef.current = url;
    setUploadedFile(file);
    setUploadUrl(url);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const handleSaveAndTranscribe = async () => {
    setTranscribeError(null);
    setResult(null);

    let readyFile: File | null = null;
    if (mode === "record" && recorder.audioBlob) {
      const fileName = `recording-${Date.now()}.${recorder.extension}`;
      readyFile = new File([recorder.audioBlob], fileName, {
        type: recorder.mimeType,
      });
    } else if (mode === "upload" && uploadedFile) {
      readyFile = uploadedFile;
    }

    if (!readyFile) return;

    const validation = validateAudioFile(readyFile);
    if (!validation.valid) {
      setTranscribeError(validation.error ?? "Invalid audio file.");
      return;
    }

    try {
      setJobState("uploading");
      const formData = new FormData();
      formData.append("file", readyFile);
      if (language !== "auto") {
        formData.append("language", language);
      }
      if (diarize) {
        formData.append("diarize", "true");
      }

      setJobState("processing");
      const response = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      });

      const payload =
        (await response.json()) as ApiResponse<TranscriptionResultData>;

      if (!response.ok || !payload.success) {
        const message = !payload.success
          ? payload.error.message
          : "Failed to transcribe audio.";
        setJobState("idle");
        setTranscribeError(message);
        return;
      }

      setResult(payload.data);

      const saveResponse = await fetch("/api/transcripts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalFileName: readyFile.name,
          transcriptionText:
            payload.data.text || "No speech detected in the audio.",
          language: payload.data.language,
          duration: payload.data.duration,
          segments: payload.data.segments,
        }),
      });

      const savedPayload =
        (await saveResponse.json()) as ApiResponse<TranscriptRecord>;

      if (saveResponse.ok && savedPayload.success) {
        setJobState("completed");
        toast.success("Note saved", "Opening your manuscript workspace.");
        router.push(`/transcripts/${savedPayload.data.id}`);
        router.refresh();
        return;
      }

      setJobState("completed");
      setTranscribeError(
        !savedPayload.success
          ? `Transcribed, but failed to save: ${savedPayload.error.message}`
          : "Transcribed, but failed to save to your workspace."
      );
    } catch {
      setJobState("idle");
      setTranscribeError(
        "Network error while sending audio for transcription. Please try again."
      );
    }
  };

  const handleSaveLiveTranscript = async () => {
    const combined = `${liveSpeech.finalText} ${liveSpeech.interimText}`.trim();
    if (!combined) return;
    setTranscribeError(null);
    setIsSavingLive(true);

    try {
      const saveResponse = await fetch("/api/transcripts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `Live Dictation — ${new Date().toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })}`,
          transcriptionText: combined,
          language: liveLanguage.split("-")[0] || "en",
          duration: liveSpeech.duration,
          segments: [],
        }),
      });

      const savedPayload =
        (await saveResponse.json()) as ApiResponse<TranscriptRecord>;

      if (saveResponse.ok && savedPayload.success) {
        toast.success("Live note saved");
        router.push(`/transcripts/${savedPayload.data.id}`);
        router.refresh();
        return;
      }

      setTranscribeError(
        !savedPayload.success
          ? savedPayload.error.message
          : "Unable to save live transcript."
      );
    } catch {
      setTranscribeError("Network error while saving live transcript.");
    } finally {
      setIsSavingLive(false);
    }
  };

  const handleCopyResult = async () => {
    if (!result?.text) return;
    await navigator.clipboard.writeText(result.text);
    setCopied(true);
    toast.success("Transcript copied to clipboard");
    setTimeout(() => setCopied(false), 1800);
  };

  const activeAudioUrl = mode === "record" ? recorder.audioUrl : uploadUrl;
  const hasReadyAudio =
    (mode === "record" &&
      recorder.status === "recorded" &&
      Boolean(recorder.audioBlob)) ||
    (mode === "upload" && Boolean(uploadedFile));

  const activeError =
    transcribeError ??
    (mode === "record"
      ? recorder.error
      : mode === "live"
      ? liveSpeech.error
      : uploadError);

  const isBusy = jobState === "uploading" || jobState === "processing";
  const isRecordingActive = mode === "record" && recorder.status === "recording";

  const statusMeta = (() => {
    if (jobState === "uploading")
      return { label: "Uploading Audio", dot: "bg-vintage-burgundy" };
    if (jobState === "processing")
      return { label: "Transcribing Ink", dot: "bg-vintage-burgundy" };
    if (jobState === "completed")
      return { label: "Saved", dot: "bg-muted-olive" };
    if (mode === "live") {
      return liveSpeech.isListening
        ? { label: "Listening", dot: "bg-vintage-burgundy" }
        : { label: "Ready for Ink", dot: "bg-muted-olive" };
    }
    if (mode === "upload") {
      if (uploadError) return { label: "Invalid File", dot: "bg-danger" };
      if (uploadedFile) return { label: "Audio Ready", dot: "bg-muted-olive" };
      return { label: "Ready for Ink", dot: "bg-muted-olive" };
    }
    switch (recorder.status) {
      case "requesting":
        return { label: "Requesting Mic", dot: "bg-warning" };
      case "recording":
        return { label: "Recording Ink", dot: "bg-vintage-burgundy" };
      case "paused":
        return { label: "Paused", dot: "bg-muted-olive" };
      case "recorded":
        return { label: "Audio Ready", dot: "bg-muted-olive" };
      case "error":
        return { label: "Mic Error", dot: "bg-danger" };
      default:
        return { label: "Ready for Ink", dot: "bg-muted-olive" };
    }
  })();

  const liveTextCombined = `${liveSpeech.finalText}${
    liveSpeech.interimText ? ` ${liveSpeech.interimText}` : ""
  }`.trim();
  const displayDuration =
    mode === "live" ? liveSpeech.duration : recorder.duration;
  const displayWords =
    mode === "live"
      ? liveTextCombined
        ? liveTextCombined.split(/\s+/).length
        : 0
      : result?.text
      ? result.text.trim().split(/\s+/).filter(Boolean).length
      : 0;
  const displayChars =
    mode === "live" ? liveTextCombined.length : result?.text?.length ?? 0;

  return (
    <div className="space-y-8">
      {/* Editorial Greeting + Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-1">
        <div className="text-center md:text-left">
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-vintage-burgundy block mb-1">
            I · Writing Desk
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-foreground leading-[1.1]">
            Your thoughts, preserved in ink.
          </h1>
          <p className="mt-1 text-sm text-muted">
            Every spoken word deserves a place on paper.
          </p>
        </div>

        {/* Mode Tabs */}
        <div className="inline-flex h-10 items-center self-center md:self-auto rounded-sm border border-faded-tan bg-antique-cream/80 p-1 text-muted">
          {(
            [
              { id: "record", label: "Record", icon: Mic },
              { id: "upload", label: "Upload", icon: Upload },
              { id: "live", label: "Dictate", icon: Radio },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                disabled={isBusy}
                onClick={() => handleModeSwitch(tab.id)}
                className={cn(
                  "pressable relative flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors duration-200 cursor-pointer disabled:opacity-50",
                  active
                    ? "text-foreground"
                    : "text-muted hover:text-foreground"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="capture-mode-pill"
                    transition={{ type: "spring", stiffness: 450, damping: 36 }}
                    className="absolute inset-0 rounded-sm bg-ivory border border-faded-tan/80 shadow-xs"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {activeError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-sm border border-danger/35 bg-danger/10 p-3.5 text-sm text-danger"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{activeError}</span>
        </div>
      )}

      {/* Centerpiece: Stacked Vintage Ivory Paper Recording Page */}
      <section className="paper-stack">
        <article className="relative z-10 rounded-sm border border-faded-tan bg-ivory shadow-[var(--shadow-card)] p-5 sm:p-8 flex flex-col gap-6">
          {/* Page Header */}
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-faded-tan pb-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-xs text-muted tabular-nums">
                {new Date().toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
              <span className="text-faded-tan" aria-hidden="true">
                ·
              </span>
              <span
                role="status"
                className="inline-flex items-center gap-1.5 rounded-full bg-antique-cream border border-faded-tan px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-foreground"
              >
                <span className={cn("h-2 w-2 rounded-full", statusMeta.dot)} />
                {statusMeta.label}
              </span>
            </div>

            <span className="font-mono text-xs text-muted tabular-nums">
              {mode === "record"
                ? "Folio Desk · Mic"
                : mode === "upload"
                ? "Folio Desk · Upload"
                : "Folio Desk · Live"}
            </span>
          </header>

          {/* Main Mode Surface */}
          {mode === "record" && (
            <div className="flex flex-col items-center justify-center gap-5 py-4 border-b border-faded-tan/70">
              {/* Wax-Seal & Brass Ring Microphone Button */}
              <button
                type="button"
                aria-label={
                  isRecordingActive
                    ? "Stop recording"
                    : recorder.status === "paused"
                    ? "Resume recording"
                    : "Start recording"
                }
                onClick={() => {
                  if (recorder.status === "idle" || recorder.status === "error") {
                    resetTranscriptionState();
                    recorder.startRecording();
                  } else if (recorder.status === "recording") {
                    recorder.stopRecording();
                  } else if (recorder.status === "paused") {
                    recorder.resumeRecording();
                  }
                }}
                className="group relative w-24 h-24 rounded-full bg-parchment border-2 border-faded-tan shadow-[0_6px_18px_-4px_rgba(53,41,31,0.22)] flex items-center justify-center transform-gpu transition-transform duration-150 ease-out hover:scale-[1.03] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vintage-burgundy cursor-pointer"
              >
                <span className="w-[72px] h-[72px] rounded-full bg-vintage-burgundy text-[#F7F1E6] border border-[#3C0705]/30 flex items-center justify-center transition-colors duration-150 group-hover:bg-burgundy-deep">
                  {isRecordingActive ? (
                    <AudioLines className="h-7 w-7" />
                  ) : recorder.status === "requesting" ? (
                    <Loader2 className="h-7 w-7 animate-spin" />
                  ) : (
                    <Mic className="h-7 w-7" />
                  )}
                </span>
              </button>

              {/* Waveform Bars & Bold Courier Prime Timer */}
              <div
                className={cn(
                  "flex items-center gap-4",
                  isRecordingActive && "is-recording"
                )}
              >
                <div className="flex items-center gap-1 h-6" aria-hidden="true">
                  {SIDE_BARS.map((w, i) => {
                    const scale = isRecordingActive
                      ? Math.max(0.35, w * (0.45 + recorder.audioLevel * 0.9))
                      : 0.45 + (i % 3) * 0.16;
                    return (
                      <span
                        key={i}
                        style={{ transform: `scaleY(${scale})` }}
                        className="wave-bar w-0.5 h-5 bg-vintage-burgundy/80 rounded-full"
                      />
                    );
                  })}
                </div>

                <span className="font-mono text-lg font-bold text-foreground tabular-nums">
                  {formatDuration(recorder.duration)}
                </span>

                <div className="flex items-center gap-1 h-6" aria-hidden="true">
                  {[...SIDE_BARS].reverse().map((w, i) => {
                    const scale = isRecordingActive
                      ? Math.max(0.35, w * (0.45 + recorder.audioLevel * 0.9))
                      : 0.45 + (i % 3) * 0.16;
                    return (
                      <span
                        key={i}
                        style={{ transform: `scaleY(${scale})` }}
                        className="wave-bar w-0.5 h-5 bg-vintage-burgundy/80 rounded-full"
                      />
                    );
                  })}
                </div>
              </div>

              {/* Transport Controls */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                {(recorder.status === "idle" || recorder.status === "error") && (
                  <Button
                    onClick={() => {
                      resetTranscriptionState();
                      recorder.startRecording();
                    }}
                  >
                    <span className="h-2.5 w-2.5 rounded-full bg-[#F7F1E6]" />
                    {recorder.status === "error"
                      ? "Try Again"
                      : "Start Recording"}
                  </Button>
                )}

                {recorder.status === "requesting" && (
                  <Button disabled>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Requesting Mic...
                  </Button>
                )}

                {recorder.status === "recording" && (
                  <>
                    <Button variant="secondary" onClick={recorder.pauseRecording}>
                      <Pause className="h-4 w-4" />
                      Pause
                    </Button>
                    <Button variant="destructive" onClick={recorder.stopRecording}>
                      <Square className="h-4 w-4" />
                      Stop
                    </Button>
                  </>
                )}

                {recorder.status === "paused" && (
                  <>
                    <Button onClick={recorder.resumeRecording}>
                      <Play className="h-4 w-4" />
                      Resume
                    </Button>
                    <Button variant="destructive" onClick={recorder.stopRecording}>
                      <Square className="h-4 w-4" />
                      Stop
                    </Button>
                  </>
                )}

                {(recorder.status === "recording" ||
                  recorder.status === "paused" ||
                  recorder.status === "recorded") && (
                  <Button
                    variant="secondary"
                    disabled={isBusy}
                    onClick={() => {
                      resetTranscriptionState();
                      recorder.cancelRecording();
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                    Clear
                  </Button>
                )}
              </div>
            </div>
          )}

          {mode === "upload" && (
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={cn(
                "flex flex-col items-center justify-center rounded-sm border-2 border-dashed bg-paper-light/50 p-10 sm:p-12 text-center transition-colors cursor-pointer",
                isDragging
                  ? "border-vintage-burgundy bg-antique-cream/60"
                  : "border-faded-tan hover:border-muted-brown"
              )}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-faded-tan bg-parchment text-vintage-burgundy mb-4">
                <FileAudio className="h-5 w-5" />
              </div>
              <p className="font-display text-xl font-semibold text-foreground">
                {uploadedFile
                  ? `${uploadedFile.name} (${formatFileSize(uploadedFile.size)})`
                  : "Drop an audio file onto the desk, or click to browse"}
              </p>
              <p className="mt-1 text-xs text-muted">
                Verified client- and server-side with magic-byte checks.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
                {["MP3", "WAV", "M4A", "WebM", "OGG"].map((fmt) => (
                  <Badge key={fmt} variant="secondary">
                    {fmt}
                  </Badge>
                ))}
                <Badge>Max {MAX_AUDIO_FILE_SIZE_LABEL}</Badge>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".mp3,.wav,.m4a,.webm,.ogg,.mp4,.mpeg,.mpga,audio/*"
                className="sr-only"
                disabled={isBusy}
                onChange={handleFileInputChange}
              />
            </label>
          )}

          {mode === "live" && (
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-faded-tan/70">
              <div className="flex items-center gap-3">
                <select
                  value={liveLanguage}
                  onChange={(e) => setLiveLanguage(e.target.value)}
                  disabled={liveSpeech.isListening}
                  aria-label="Live dictation language"
                  className="h-9 rounded-sm border border-faded-tan bg-paper-light/60 px-2.5 text-xs text-foreground"
                >
                  <option value="en-IN">English (India / Hinglish)</option>
                  <option value="en-US">English (US)</option>
                  <option value="hi-IN">Hindi (hi-IN)</option>
                  <option value="es-ES">Spanish (es-ES)</option>
                  <option value="fr-FR">French (fr-FR)</option>
                </select>
                <span className="font-mono text-sm font-bold text-foreground tabular-nums">
                  {formatDuration(liveSpeech.duration)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!liveSpeech.isListening ? (
                  <Button
                    onClick={() => liveSpeech.start(liveLanguage)}
                    disabled={!liveSpeech.isSupported}
                  >
                    <Radio className="h-4 w-4" />
                    Start Dictation
                  </Button>
                ) : (
                  <Button variant="destructive" onClick={liveSpeech.stop}>
                    <Square className="h-4 w-4" />
                    Stop
                  </Button>
                )}
                {(liveSpeech.finalText || liveSpeech.interimText) && (
                  <>
                    <Button
                      variant="secondary"
                      onClick={liveSpeech.reset}
                      disabled={liveSpeech.isListening || isSavingLive}
                    >
                      Clear Text
                    </Button>
                    <Button
                      variant="olive"
                      onClick={handleSaveLiveTranscript}
                      disabled={liveSpeech.isListening || isSavingLive}
                    >
                      {isSavingLive ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <BookmarkPlus className="h-4 w-4" />
                      )}
                      Save Note
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Playback & Transcribe Controls for Ready Audio */}
          {hasReadyAudio && activeAudioUrl && (
            <div className="rounded-sm border border-faded-tan bg-antique-cream/55 p-4 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ivory border border-faded-tan text-vintage-burgundy shrink-0">
                    <Volume2 className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {mode === "upload" && uploadedFile
                        ? uploadedFile.name
                        : `Microphone recording (${formatDuration(recorder.duration)})`}
                    </p>
                    <p className="font-mono text-[11px] text-muted truncate">
                      {mode === "upload" && uploadedFile
                        ? formatFileSize(uploadedFile.size)
                        : recorder.audioBlob
                        ? `${formatFileSize(recorder.audioBlob.size)} · ${recorder.mimeType}`
                        : null}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    disabled={isBusy}
                    aria-label="Audio language"
                    className="h-9 rounded-sm border border-faded-tan bg-ivory px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vintage-burgundy/50 disabled:opacity-50"
                  >
                    <option value="auto">Auto-detect language</option>
                    <option value="en">English (en)</option>
                    <option value="hi">Hindi / Hinglish (hi)</option>
                    <option value="es">Spanish (es)</option>
                    <option value="fr">French (fr)</option>
                    <option value="de">German (de)</option>
                  </select>

                  <label className="inline-flex items-center gap-1.5 text-xs text-muted cursor-pointer px-1">
                    <input
                      type="checkbox"
                      checked={diarize}
                      onChange={(e) => setDiarize(e.target.checked)}
                      disabled={isBusy}
                      className="rounded-sm border-faded-tan accent-vintage-burgundy"
                    />
                    <span>Identify speakers</span>
                  </label>

                  <Button
                    variant="secondary"
                    disabled={isBusy}
                    onClick={() => {
                      resetTranscriptionState();
                      if (mode === "record") {
                        recorder.resetRecording();
                      } else {
                        clearUpload();
                      }
                    }}
                  >
                    Discard
                  </Button>

                  <Button disabled={isBusy} onClick={handleSaveAndTranscribe}>
                    {isBusy ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {jobState === "uploading" ? "Uploading..." : "Transcribing..."}
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Transcribe to Ink
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <audio
                controls
                src={activeAudioUrl}
                className="w-full h-10"
                preload="metadata"
              />
            </div>
          )}

          {/* Ruled Live Typewriter Manuscript Canvas */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                Live Typewriter Manuscript
              </span>
              <span className="font-mono text-[11px] text-muted">
                Courier Prime · 16pt
              </span>
            </div>

            <div
              className="journal-lines min-h-[200px] p-4 sm:p-6 bg-paper-light/60 border border-faded-tan/80 rounded-sm font-mono text-[15px] sm:text-[16px] leading-[29px] text-foreground"
              aria-live="polite"
            >
              {mode === "live" ? (
                liveSpeech.finalText || liveSpeech.interimText ? (
                  <p className="whitespace-pre-wrap">
                    {liveSpeech.finalText}
                    <span className="text-vintage-burgundy italic">
                      {liveSpeech.interimText}
                    </span>
                    <span className="ink-cursor" aria-hidden="true" />
                  </p>
                ) : (
                  <p className="text-muted italic">
                    {liveSpeech.isSupported
                      ? "Your words will find their way onto this page..."
                      : "Your browser does not support Web Speech dictation. Switch to Record or Upload."}
                    <span className="ink-cursor" aria-hidden="true" />
                  </p>
                )
              ) : result?.text ? (
                <p className="whitespace-pre-wrap">
                  {result.text}
                  <span className="ink-cursor" aria-hidden="true" />
                </p>
              ) : (
                <p className="text-muted italic">
                  {isBusy
                    ? "Transcribing your recording onto the page..."
                    : "Your words will find their way onto this page..."}
                  <span className="ink-cursor" aria-hidden="true" />
                </p>
              )}
            </div>
          </div>

          {/* Paper Footer: Metrics & Quick Copy */}
          <footer className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-faded-tan">
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-muted tabular-nums">
              <span>{displayWords} words</span>
              <span className="text-faded-tan" aria-hidden="true">·</span>
              <span>{displayChars} characters</span>
              <span className="text-faded-tan" aria-hidden="true">·</span>
              <span>{formatDuration(displayDuration)} duration</span>
            </div>

            {result?.text && (
              <Button variant="secondary" size="sm" onClick={handleCopyResult}>
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-muted-olive" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copied ? "Copied" : "Copy Transcript"}
              </Button>
            )}
          </footer>
        </article>
      </section>

      {/* Fallback timestamped segments if save failed after transcription */}
      {result && result.segments.length > 0 && (
        <article className="rounded-sm border border-faded-tan bg-ivory p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-faded-tan pb-3">
            <h2 className="font-display text-xl font-semibold text-foreground inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-muted-olive" />
              Timestamped Segments
            </h2>
            <div className="flex items-center gap-3 font-mono text-xs text-muted">
              <span className="inline-flex items-center gap-1 uppercase">
                <Globe className="h-3.5 w-3.5" />
                {result.language}
              </span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="h-3.5 w-3.5" />
                {formatDuration(result.duration)}
              </span>
            </div>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {result.segments.map((seg) => (
              <div
                key={seg.id}
                className="flex items-start gap-3 rounded-sm border border-faded-tan/70 bg-paper-light/60 p-2.5 text-sm"
              >
                <span className="font-mono text-xs text-vintage-burgundy shrink-0 mt-0.5 tabular-nums">
                  {formatTimestamp(seg.start)}
                </span>
                <span className="text-foreground">{seg.text}</span>
              </div>
            ))}
          </div>
        </article>
      )}
    </div>
  );
}
