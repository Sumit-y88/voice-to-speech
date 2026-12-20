import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongoose";
import { TranscriptModel } from "@/models/transcript.model";
import { requireAuth } from "@/lib/auth/require-auth";
import { qaRequestSchema } from "@/lib/ai/schemas";
import { AIConfigurationError } from "@/lib/ai/llm";
import { runTranscriptQaChain } from "@/lib/ai/chains/transcript-qa.chain";
import {
  checkRateLimit,
  rateLimitExceededResponse,
} from "@/lib/security/rate-limit";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await requireAuth();
    if (!authResult.ok) return authResult.response;

    const rate = checkRateLimit({
      key: `ai:${authResult.user.id}`,
      limit: 30,
      windowMs: 5 * 60 * 1000,
    });
    if (!rate.allowed) {
      return rateLimitExceededResponse(rate.retryAfterSeconds);
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "INVALID_ID", message: "Invalid transcript ID." },
        },
        { status: 400 }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: { code: "INVALID_JSON", message: "Request body must be valid JSON." },
        },
        { status: 400 }
      );
    }

    const parsed = qaRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message ?? "Invalid question.",
          },
        },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const transcript = await TranscriptModel.findOne({
      _id: id,
      userId: authResult.user.id,
    }).select("transcriptionText");

    if (!transcript) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "NOT_FOUND", message: "Transcript not found." },
        },
        { status: 404 }
      );
    }

    const answer = await runTranscriptQaChain({
      transcriptText: transcript.transcriptionText,
      question: parsed.data.question,
      history: parsed.data.history,
    });

    return NextResponse.json({
      success: true,
      data: { answer },
    });
  } catch (error) {
    console.error("[AI QA Error]", error);

    const rawMsg = error instanceof Error ? error.message : "";
    let message =
      error instanceof AIConfigurationError
        ? error.message
        : "Unable to answer question right now. Please try again.";

    if (!(error instanceof AIConfigurationError)) {
      if (/401|403|api key|unauthorized|invalid_api_key/i.test(rawMsg)) {
        message =
          "AI provider authentication failed. Please check CHAT_MODEL_API_KEY and CHAT_MODEL_PROVIDER in .env.";
      } else if (/404|model.*not found|does not exist/i.test(rawMsg)) {
        message =
          "The configured CHAT_MODEL_NAME was not found for CHAT_MODEL_PROVIDER. Check your .env settings.";
      } else if (/429|rate limit|quota/i.test(rawMsg)) {
        message = "AI provider rate limit or quota exceeded. Please try again shortly.";
      }
    }

    return NextResponse.json(
      {
        success: false,
        error: {
          code: error instanceof AIConfigurationError ? "AI_CONFIG_ERROR" : "AI_QA_FAILED",
          message,
        },
      },
      { status: error instanceof AIConfigurationError ? 500 : 502 }
    );
  }
}
