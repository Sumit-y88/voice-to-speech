"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Mic,
  Pause,
  Play,
  Square,
  Trash2,
  Upload,
  Sparkles,
  Volume2,
  ShieldCheck,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Copy,
  Check,
  Clock,
  Globe,
  Radio,
  Save,
  FileAudio,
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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

const BAR_WEIGHTS = [
  0.32, 0.52, 0.42, 0.85, 0.65, 1.0, 0.78, 0.48, 0.92, 0.95, 0.7, 0.45, 0.82,
  0.9, 0.6, 0.38, 0.74, 0.86, 0.54, 0.36, 0.64, 0.8, 0.48, 0.3,
];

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
        toast.success("Transcript saved", "Opening your transcript workspace.");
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
        toast.success("Live transcript saved");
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
    toast.success("Copied to clipboard");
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

  const badgeInfo = (() => {
    if (jobState === "uploading") return { label: "Uploading...", variant: "default" as const };
    if (jobState === "processing") return { label: "Transcribing...", variant: "default" as const };
    if (jobState === "completed") return { label: "Completed", variant: "success" as const };
    if (mode === "live") {
      return liveSpeech.isListening
        ? { label: "Listening", variant: "danger" as const }
        : { label: "Ready", variant: "secondary" as const };
    }
    if (mode === "upload") {
      if (uploadError) return { label: "Invalid File", variant: "danger" as const };
      if (uploadedFile) return { label: "Audio Ready", variant: "default" as const };
      return { label: "Ready", variant: "secondary" as const };
    }
    switch (recorder.status) {
      case "requesting":
        return { label: "Requesting Mic", variant: "warning" as const };
      case "recording":
        return { label: "Recording", variant: "danger" as const };
      case "paused":
        return { label: "Paused", variant: "warning" as const };
      case "recorded":
        return { label: "Audio Ready", variant: "default" as const };
      case "error":
        return { label: "Mic Error", variant: "danger" as const };
      default:
        return { label: "Ready", variant: "secondary" as const };
    }
  })();

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Capture Studio
          </h1>
          <p className="mt-1 text-sm text-muted">
            Record from your microphone, upload an audio file, or dictate live.
          </p>
        </div>

        <div className="inline-flex h-9 items-center rounded-lg bg-surface-elevated p-1 text-muted self-start">
          <button
            type="button"
            disabled={isBusy}
            onClick={() => handleModeSwitch("record")}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-all cursor-pointer disabled:opacity-50",
              mode === "record"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted hover:text-foreground"
            )}
          >
            <Mic className="h-3.5 w-3.5" />
            Record
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => handleModeSwitch("upload")}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-all cursor-pointer disabled:opacity-50",
              mode === "upload"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted hover:text-foreground"
            )}
          >
            <Upload className="h-3.5 w-3.5" />
            Upload
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => handleModeSwitch("live")}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-all cursor-pointer disabled:opacity-50",
              mode === "live"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted hover:text-foreground"
            )}
          >
            <Radio className="h-3.5 w-3.5" />
            Live Dictation
          </button>
        </div>
      </div>

      {activeError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-500/35 bg-red-500/10 p-3.5 text-sm text-red-400"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{activeError}</span>
        </div>
      )}

      <Card className="overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between border-b border-border pb-4">
          <div className="space-y-1">
            <CardTitle>
              {mode === "record"
                ? "Microphone Recorder"
                : mode === "upload"
                ? "Audio File Upload"
                : "Live Streaming Dictation"}
            </CardTitle>
            <CardDescription className="flex items-center gap-1.5 text-xs">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              {mode === "record"
                ? `Captures locally in your browser (${recorder.mimeType}).`
                : mode === "upload"
                ? `MP3, WAV, M4A, WebM, OGG, MP4 · Max ${MAX_AUDIO_FILE_SIZE_LABEL}`
                : "Streams interim and final speech via browser Web Speech API."}
            </CardDescription>
          </div>
          <Badge variant={badgeInfo.variant}>{badgeInfo.label}</Badge>
        </CardHeader>

        <CardContent className="pt-6 space-y-6">
          {mode === "live" ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <select
                    value={liveLanguage}
                    onChange={(e) => setLiveLanguage(e.target.value)}
                    disabled={liveSpeech.isListening}
                    aria-label="Live dictation language"
                    className="h-9 rounded-lg border border-border bg-background px-2.5 text-xs text-foreground"
                  >
                    <option value="en-IN">English (India / Hinglish)</option>
                    <option value="en-US">English (US)</option>
                    <option value="hi-IN">Hindi (hi-IN)</option>
                    <option value="es-ES">Spanish (es-ES)</option>
                    <option value="fr-FR">French (fr-FR)</option>
                  </select>
                  <span className="font-mono text-sm font-medium text-foreground">
                    {formatDuration(liveSpeech.duration)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {!liveSpeech.isListening ? (
                    <Button
                      onClick={() => liveSpeech.start(liveLanguage)}
                      disabled={!liveSpeech.isSupported}
                    >
                      <Radio className="h-4 w-4" />
                      Start Live Dictation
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
                        variant="outline"
                        onClick={liveSpeech.reset}
                        disabled={liveSpeech.isListening || isSavingLive}
                      >
                        Clear
                      </Button>
                      <Button
                        onClick={handleSaveLiveTranscript}
                        disabled={liveSpeech.isListening || isSavingLive}
                      >
                        {isSavingLive ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Save className="h-4 w-4" />
                        )}
                        Save Transcript
                      </Button>
                    </>
                  )}
                </div>
              </div>

              <div className="min-h-[200px] rounded-2xl border border-border bg-background p-5 text-sm leading-relaxed">
                {liveSpeech.finalText || liveSpeech.interimText ? (
                  <p className="text-foreground whitespace-pre-wrap">
                    {liveSpeech.finalText}
                    <span className="text-accent italic">
                      {liveSpeech.interimText}
                    </span>
                  </p>
                ) : (
                  <p className="text-muted">
                    {liveSpeech.isSupported
                      ? "Click Start Live Dictation and begin speaking. Words will stream here in real time."
                      : "Your browser does not support the Web Speech API. Use Chrome/Edge or switch to Record."}
                  </p>
                )}
              </div>
            </div>
          ) : mode === "record" ? (
            <div className="rounded-lg border border-border bg-background p-6 sm:p-8 flex flex-col items-center justify-center space-y-6">
              <div className="text-center space-y-1">
                <div className="font-mono text-4xl sm:text-5xl font-bold tracking-tight text-foreground">
                  {formatDuration(recorder.duration)}
                </div>
                <p className="text-xs text-muted">
                  {recorder.status === "recording"
                    ? "Capturing live audio from your microphone"
                    : recorder.status === "paused"
                    ? "Recording paused — resume or stop when ready"
                    : recorder.status === "recorded"
                    ? "Recording captured — preview or transcribe below"
                    : "Press Start Recording to capture audio"}
                </p>
              </div>

              {/* Reactive Audio Waveform */}
              <div
                className="flex items-center justify-center gap-1.5 h-16 w-full max-w-md rounded-lg border border-border bg-surface-elevated/40 px-4"
                aria-hidden="true"
              >
                {BAR_WEIGHTS.map((weight, idx) => {
                  const pct =
                    recorder.status === "recording"
                      ? Math.max(
                          14,
                          Math.round(weight * (22 + recorder.audioLevel * 78))
                        )
                      : 18;
                  return (
                    <div
                      key={idx}
                      style={{ height: `${pct}%` }}
                      className={cn(
                        "w-1.5 rounded-full transition-all duration-75",
                        recorder.status === "recording"
                          ? "bg-foreground"
                          : "bg-border-strong"
                      )}
                    />
                  );
                })}
              </div>

              {/* Studio Controls */}
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {(recorder.status === "idle" || recorder.status === "error") && (
                  <Button
                    size="lg"
                    onClick={() => {
                      resetTranscriptionState();
                      recorder.startRecording();
                    }}
                  >
                    <Mic className="h-4 w-4" />
                    {recorder.status === "error"
                      ? "Try Again"
                      : "Start Recording"}
                  </Button>
                )}

                {recorder.status === "requesting" && (
                  <Button size="lg" disabled>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Requesting Microphone...
                  </Button>
                )}

                {recorder.status === "recording" && (
                  <>
                    <Button
                      variant="secondary"
                      size="lg"
                      onClick={recorder.pauseRecording}
                    >
                      <Pause className="h-4 w-4" />
                      Pause
                    </Button>
                    <Button
                      variant="destructive"
                      size="lg"
                      onClick={recorder.stopRecording}
                    >
                      <Square className="h-4 w-4" />
                      Stop Recording
                    </Button>
                  </>
                )}

                {recorder.status === "paused" && (
                  <>
                    <Button size="lg" onClick={recorder.resumeRecording}>
                      <Play className="h-4 w-4" />
                      Resume
                    </Button>
                    <Button
                      variant="destructive"
                      size="lg"
                      onClick={recorder.stopRecording}
                    >
                      <Square className="h-4 w-4" />
                      Stop
                    </Button>
                  </>
                )}

                {(recorder.status === "recording" ||
                  recorder.status === "paused" ||
                  recorder.status === "recorded") && (
                  <Button
                    variant="ghost"
                    disabled={isBusy}
                    onClick={() => {
                      resetTranscriptionState();
                      recorder.cancelRecording();
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                    Cancel
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={cn(
                "flex flex-col items-center justify-center rounded-2xl border-2 border-dashed bg-background/70 p-12 text-center transition-all cursor-pointer",
                isDragging
                  ? "border-accent bg-accent-subtle/40"
                  : "border-border hover:border-border-strong"
              )}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-surface-elevated text-foreground mb-4">
                <FileAudio className="h-5 w-5" />
              </div>
              <p className="text-sm font-semibold text-foreground">
                {uploadedFile
                  ? `${uploadedFile.name} (${formatFileSize(uploadedFile.size)})`
                  : "Drag & drop your audio file here, or click to browse"}
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
                {["MP3", "WAV", "M4A", "WebM", "OGG"].map((fmt) => (
                  <Badge key={fmt} variant="secondary">
                    {fmt}
                  </Badge>
                ))}
                <Badge variant="default">Max {MAX_AUDIO_FILE_SIZE_LABEL}</Badge>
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

          {/* Playback & Transcribe Controls */}
          {hasReadyAudio && activeAudioUrl && (
            <div className="rounded-2xl border border-border bg-surface-elevated/60 p-4 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-subtle text-accent">
                    <Volume2 className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {mode === "upload" && uploadedFile
                        ? uploadedFile.name
                        : `Microphone recording (${formatDuration(
                            recorder.duration
                          )})`}
                    </p>
                    <p className="text-xs text-muted">
                      {mode === "upload" && uploadedFile
                        ? formatFileSize(uploadedFile.size)
                        : recorder.audioBlob
                        ? `${formatFileSize(recorder.audioBlob.size)} · ${
                            recorder.mimeType
                          }`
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
                    className="h-9 rounded-lg border border-border bg-surface px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50"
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
                      className="rounded border-border bg-surface accent-accent"
                    />
                    <span>Identify speakers</span>
                  </label>
                  <Button
                    variant="outline"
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
                        {jobState === "uploading"
                          ? "Uploading..."
                          : "Transcribing..."}
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Transcribe Audio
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
        </CardContent>
      </Card>

      {/* Fallback result view if save failed */}
      {result && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between border-b border-border pb-4">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Transcription Result
              </CardTitle>
              <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
                <span className="inline-flex items-center gap-1 uppercase">
                  <Globe className="h-3.5 w-3.5" />
                  {result.language}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {formatDuration(result.duration)}
                </span>
              </div>
            </div>

            <Button variant="outline" size="sm" onClick={handleCopyResult}>
              {copied ? (
                <Check className="h-4 w-4 text-emerald-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              {copied ? "Copied" : "Copy"}
            </Button>
          </CardHeader>

          <CardContent className="pt-5 space-y-5">
            <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
              {result.text || "No speech detected in the audio."}
            </p>

            {result.segments.length > 0 && (
              <div className="space-y-2 border-t border-border pt-4">
                <h4 className="text-xs font-medium uppercase tracking-wider text-muted">
                  Timestamped Segments
                </h4>
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {result.segments.map((seg) => (
                    <div
                      key={seg.id}
                      className="flex items-start gap-3 rounded-lg border border-border/70 bg-background/60 p-2.5 text-sm"
                    >
                      <span className="font-mono text-xs text-accent shrink-0 mt-0.5">
                        {formatTimestamp(seg.start)}
                      </span>
                      <span className="text-foreground">{seg.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
