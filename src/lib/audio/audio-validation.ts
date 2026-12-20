export const MAX_AUDIO_FILE_SIZE_BYTES = Math.floor(4.5 * 1024 * 1024); // 4.5 MB (Vercel serverless limit)
export const MAX_AUDIO_FILE_SIZE_LABEL = "4.5 MB";

export const SUPPORTED_AUDIO_EXTENSIONS = [
  "mp3",
  "wav",
  "m4a",
  "webm",
  "ogg",
  "mp4",
  "mpeg",
  "mpga",
] as const;

export const SUPPORTED_AUDIO_MIME_TYPES = [
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/wave",
  "audio/x-wav",
  "audio/mp4",
  "audio/x-m4a",
  "audio/m4a",
  "audio/webm",
  "audio/ogg",
  "video/webm", // Some browsers report recorded WebM with video/webm container
] as const;

export interface AudioValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validates an audio file's size, extension, and MIME type before upload.
 */
export function validateAudioFile(file: {
  name: string;
  type: string;
  size: number;
}): AudioValidationResult {
  if (file.size <= 0) {
    return { valid: false, error: "The selected audio file is empty." };
  }

  if (file.size > MAX_AUDIO_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `Audio file exceeds the ${MAX_AUDIO_FILE_SIZE_LABEL} upload limit.`,
    };
  }

  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const baseMimeType = file.type.split(";")[0].trim().toLowerCase();

  const hasValidExtension = (
    SUPPORTED_AUDIO_EXTENSIONS as readonly string[]
  ).includes(extension);
  const hasValidMime =
    baseMimeType === ""
      ? hasValidExtension
      : (SUPPORTED_AUDIO_MIME_TYPES as readonly string[]).includes(
          baseMimeType
        );

  if (!hasValidExtension && !hasValidMime) {
    return {
      valid: false,
      error:
        "Unsupported audio format. Please use MP3, WAV, M4A, WebM, OGG, or MP4.",
    };
  }

  if (!hasValidExtension) {
    return {
      valid: false,
      error: `Unsupported file extension ".${extension || "unknown"}".`,
    };
  }

  return { valid: true };
}

export interface SupportedMimeOption {
  mimeType: string;
  extension: string;
}

const MIME_CANDIDATES: SupportedMimeOption[] = [
  { mimeType: "audio/webm;codecs=opus", extension: "webm" },
  { mimeType: "audio/webm", extension: "webm" },
  { mimeType: "audio/mp4", extension: "m4a" },
  { mimeType: "audio/ogg;codecs=opus", extension: "ogg" },
];

/**
 * Detects the best audio MIME type supported by the current browser's MediaRecorder.
 */
export function getSupportedAudioMimeType(): SupportedMimeOption | null {
  if (typeof window === "undefined" || typeof MediaRecorder === "undefined") {
    return null;
  }

  if (typeof MediaRecorder.isTypeSupported !== "function") {
    return { mimeType: "", extension: "webm" };
  }

  for (const candidate of MIME_CANDIDATES) {
    if (MediaRecorder.isTypeSupported(candidate.mimeType)) {
      return candidate;
    }
  }

  return { mimeType: "", extension: "webm" };
}

/**
 * Maps browser getUserMedia / MediaRecorder errors to clear user-facing messages.
 */
export function mapMicrophoneError(error: unknown): string {
  if (error instanceof DOMException || (error && typeof error === "object" && "name" in error)) {
    const name = String((error as { name: string }).name);
    switch (name) {
      case "NotAllowedError":
      case "PermissionDeniedError":
        return "Microphone access was denied. Please allow microphone permissions in your browser settings and try again.";
      case "NotFoundError":
      case "DevicesNotFoundError":
        return "No microphone device was found. Please connect a microphone and try again.";
      case "NotReadableError":
      case "TrackStartError":
        return "Your microphone is currently in use by another application.";
      case "OverconstrainedError":
        return "No microphone matched the requested audio constraints.";
      case "SecurityError":
        return "Microphone access requires a secure HTTPS or localhost connection.";
      default:
        break;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Unable to access your microphone. Please check your device and browser permissions.";
}
