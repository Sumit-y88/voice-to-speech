import Groq from "groq-sdk";
import type { TranscriptSegment } from "@/types";

export interface NormalizedTranscription {
  text: string;
  language: string;
  duration: number;
  segments: TranscriptSegment[];
}

export class TranscriptionServiceError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code: string, statusCode: number) {
    super(message);
    this.name = "TranscriptionServiceError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

interface RawGroqSegment {
  id?: unknown;
  start?: unknown;
  end?: unknown;
  text?: unknown;
}

interface RawGroqVerboseResponse {
  text?: unknown;
  language?: unknown;
  duration?: unknown;
  segments?: unknown;
}

/**
 * Normalizes provider-specific transcription payloads into VoxNote's standard contract.
 */
export function normalizeGroqTranscription(
  raw: unknown
): NormalizedTranscription {
  if (!raw || typeof raw !== "object") {
    throw new TranscriptionServiceError(
      "Received an invalid response from the transcription provider.",
      "PROVIDER_INVALID_RESPONSE",
      502
    );
  }

  const data = raw as RawGroqVerboseResponse;
  const text = typeof data.text === "string" ? data.text.trim() : "";
  const language =
    typeof data.language === "string" && data.language.trim()
      ? data.language.trim().toLowerCase()
      : "en";
  const duration =
    typeof data.duration === "number" && Number.isFinite(data.duration)
      ? Math.max(0, Math.round(data.duration))
      : 0;

  const segments: TranscriptSegment[] = Array.isArray(data.segments)
    ? data.segments
        .map((seg, index): TranscriptSegment | null => {
          if (!seg || typeof seg !== "object") return null;
          const item = seg as RawGroqSegment;
          const segText = typeof item.text === "string" ? item.text.trim() : "";
          if (!segText) return null;

          return {
            id: typeof item.id === "number" ? item.id : index,
            start:
              typeof item.start === "number" && Number.isFinite(item.start)
                ? Math.max(0, item.start)
                : 0,
            end:
              typeof item.end === "number" && Number.isFinite(item.end)
                ? Math.max(0, item.end)
                : 0,
            text: segText,
          };
        })
        .filter((seg): seg is TranscriptSegment => seg !== null)
    : [];

  return {
    text,
    language,
    duration,
    segments,
  };
}

export interface TranscribeAudioOptions {
  file: File;
  language?: string;
}

const DEFAULT_GROQ_MODEL = "whisper-large-v3-turbo";

/**
 * Transcribes an audio File using Groq Speech-to-Text (whisper-large-v3-turbo).
 * Provider-specific logic is isolated here so alternative providers can be added cleanly.
 */
export async function transcribeAudio({
  file,
  language,
}: TranscribeAudioOptions): Promise<NormalizedTranscription> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new TranscriptionServiceError(
      "Transcription service is not configured. Missing GROQ_API_KEY on the server.",
      "CONFIGURATION_ERROR",
      500
    );
  }

  const client = new Groq({ apiKey });
  const model = process.env.TRANSCRIPTION_MODEL || DEFAULT_GROQ_MODEL;

  try {
    const response = await client.audio.transcriptions.create(
      {
        file,
        model,
        response_format: "verbose_json",
        timestamp_granularities: ["segment"],
        ...(language ? { language } : {}),
      },
      { timeout: 60_000 }
    );

    return normalizeGroqTranscription(response);
  } catch (error) {
    if (error instanceof TranscriptionServiceError) {
      throw error;
    }

    if (error instanceof Groq.APIError) {
      if (error.status === 400) {
        throw new TranscriptionServiceError(
          "The audio file could not be processed. Please ensure it is a valid, non-corrupted audio recording.",
          "INVALID_AUDIO",
          400
        );
      }
      if (error.status === 413) {
        throw new TranscriptionServiceError(
          "The audio file exceeds the transcription provider size limit.",
          "FILE_TOO_LARGE",
          413
        );
      }
      if (error.status === 429) {
        throw new TranscriptionServiceError(
          "Transcription rate limit reached. Please wait a moment and try again.",
          "RATE_LIMITED",
          429
        );
      }
      if (error.status === 408 || error.status === 504) {
        throw new TranscriptionServiceError(
          "Transcription timed out. Try a shorter audio clip.",
          "PROVIDER_TIMEOUT",
          504
        );
      }

      throw new TranscriptionServiceError(
        "The transcription provider returned an error. Please try again.",
        "PROVIDER_ERROR",
        502
      );
    }

    if (error instanceof Error && error.name === "APIConnectionTimeoutError") {
      throw new TranscriptionServiceError(
        "Transcription request timed out. Please try again.",
        "PROVIDER_TIMEOUT",
        504
      );
    }

    throw new TranscriptionServiceError(
      "Unexpected error while transcribing audio.",
      "TRANSCRIPTION_FAILED",
      500
    );
  }
}
