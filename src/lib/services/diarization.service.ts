import type { TranscriptSegment } from "@/types";
import {
  TranscriptionServiceError,
  type NormalizedTranscription,
} from "@/lib/services/transcription.service";

interface DeepgramUtterance {
  start?: number;
  end?: number;
  transcript?: string;
  speaker?: number;
}

interface DeepgramResponse {
  metadata?: {
    duration?: number;
  };
  results?: {
    channels?: Array<{
      detected_language?: string;
      alternatives?: Array<{
        transcript?: string;
      }>;
    }>;
    utterances?: DeepgramUtterance[];
  };
}

/**
 * Transcribes audio with speaker diarization via Deepgram Nova-2 when DEEPGRAM_API_KEY is configured.
 * Groq Whisper does not natively provide speaker diarization, so diarization is explicitly separated.
 */
export async function transcribeWithDiarization(params: {
  file: File;
  language?: string;
}): Promise<NormalizedTranscription> {
  const apiKey = process.env.DEEPGRAM_API_KEY;
  if (!apiKey) {
    throw new TranscriptionServiceError(
      "Speaker diarization requires DEEPGRAM_API_KEY on the server. Basic Whisper transcription does not identify speakers.",
      "DIARIZATION_NOT_CONFIGURED",
      501
    );
  }

  const query = new URLSearchParams({
    model: "nova-2",
    smart_format: "true",
    diarize: "true",
    utterances: "true",
  });

  if (params.language) {
    query.set("language", params.language);
  } else {
    query.set("detect_language", "true");
  }

  const buffer = await params.file.arrayBuffer();
  const response = await fetch(
    `https://api.deepgram.com/v1/listen?${query.toString()}`,
    {
      method: "POST",
      headers: {
        Authorization: `Token ${apiKey}`,
        "Content-Type": params.file.type || "application/octet-stream",
      },
      body: buffer,
    }
  );

  if (!response.ok) {
    throw new TranscriptionServiceError(
      "Diarization provider returned an error. Please try standard transcription or retry.",
      "DIARIZATION_PROVIDER_ERROR",
      response.status === 429 ? 429 : 502
    );
  }

  const raw = (await response.json()) as DeepgramResponse;
  const channel = raw.results?.channels?.[0];
  const text = channel?.alternatives?.[0]?.transcript?.trim() ?? "";
  const language = channel?.detected_language?.toLowerCase() ?? params.language ?? "en";
  const duration = Math.round(raw.metadata?.duration ?? 0);

  const segments: TranscriptSegment[] = (raw.results?.utterances ?? []).map(
    (u, index) => ({
      id: index,
      start: u.start ?? 0,
      end: u.end ?? 0,
      text: (u.transcript ?? "").trim(),
      speaker:
        typeof u.speaker === "number" ? `Speaker ${u.speaker + 1}` : null,
    })
  );

  return { text, language, duration, segments };
}
