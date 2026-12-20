import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth/require-auth";
import {
  MAX_AUDIO_FILE_SIZE_BYTES,
  validateAudioFile,
} from "@/lib/audio/audio-validation";
import { hasValidAudioSignature } from "@/lib/audio/file-signature";
import {
  checkRateLimit,
  rateLimitExceededResponse,
} from "@/lib/security/rate-limit";
import {
  transcribeAudio,
  TranscriptionServiceError,
} from "@/lib/services/transcription.service";
import { transcribeWithDiarization } from "@/lib/services/diarization.service";

const languageSchema = z
  .string()
  .trim()
  .regex(/^[a-zA-Z]{2,5}$/, "Invalid ISO language code")
  .optional();

export async function POST(request: Request) {
  try {
    const authResult = await requireAuth();
    if (!authResult.ok) {
      return authResult.response;
    }

    const rate = checkRateLimit({
      key: `transcribe:${authResult.user.id}`,
      limit: 15,
      windowMs: 5 * 60 * 1000,
    });
    if (!rate.allowed) {
      return rateLimitExceededResponse(rate.retryAfterSeconds);
    }

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_MULTIPART",
            message: "Request must be valid multipart/form-data containing an audio file.",
          },
        },
        { status: 400 }
      );
    }

    const fileEntry = formData.get("file");
    if (!(fileEntry instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "MISSING_FILE",
            message: "An audio file is required under the 'file' field.",
          },
        },
        { status: 400 }
      );
    }

    if (fileEntry.size > MAX_AUDIO_FILE_SIZE_BYTES) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "FILE_TOO_LARGE",
            message: "Audio file exceeds the 4.5 MB upload limit.",
          },
        },
        { status: 413 }
      );
    }

    const validation = validateAudioFile(fileEntry);
    if (!validation.valid) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_AUDIO_FILE",
            message: validation.error ?? "Invalid audio file.",
          },
        },
        { status: 400 }
      );
    }

    const headerBytes = new Uint8Array(
      await fileEntry.slice(0, 16).arrayBuffer()
    );
    if (!hasValidAudioSignature(headerBytes)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_AUDIO_SIGNATURE",
            message:
              "File contents do not match a valid audio format signature.",
          },
        },
        { status: 400 }
      );
    }

    const rawLanguage = formData.get("language");
    const parsedLanguage = languageSchema.safeParse(
      typeof rawLanguage === "string" && rawLanguage.trim() !== ""
        ? rawLanguage
        : undefined
    );

    if (!parsedLanguage.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid language parameter.",
          },
        },
        { status: 400 }
      );
    }

    const diarize = formData.get("diarize") === "true";

    const result = diarize
      ? await transcribeWithDiarization({
          file: fileEntry,
          language: parsedLanguage.data?.toLowerCase(),
        })
      : await transcribeAudio({
          file: fileEntry,
          language: parsedLanguage.data?.toLowerCase(),
        });

    return NextResponse.json(
      {
        success: true,
        data: result,
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof TranscriptionServiceError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: error.code,
            message: error.message,
          },
        },
        { status: error.statusCode }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: "An unexpected error occurred during transcription.",
        },
      },
      { status: 500 }
    );
  }
}
