import mongoose from "mongoose";
import { NextResponse, after } from "next/server";
import { connectToDatabase } from "@/lib/db/mongoose";
import { TranscriptModel } from "@/models/transcript.model";
import { requireAuth } from "@/lib/auth/require-auth";
import { correctRequestSchema } from "@/lib/ai/schemas";
import {
  checkRateLimit,
  rateLimitExceededResponse,
} from "@/lib/security/rate-limit";
import { enqueueJob, processJob } from "@/lib/jobs/job-runner";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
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

  let rawBody: unknown = {};
  try {
    const text = await request.text();
    if (text.trim()) {
      rawBody = JSON.parse(text);
    }
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INVALID_JSON",
          message: "Request body must be valid JSON.",
        },
      },
      { status: 400 }
    );
  }

  const parsedBody = correctRequestSchema.safeParse(rawBody);
  if (!parsedBody.success) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid correction mode.",
        },
      },
      { status: 400 }
    );
  }

  await connectToDatabase();
  const transcript = await TranscriptModel.findOne({
    _id: id,
    userId: authResult.user.id,
  }).select("_id transcriptionText");

  if (!transcript) {
    return NextResponse.json(
      {
        success: false,
        error: { code: "NOT_FOUND", message: "Transcript not found." },
      },
      { status: 404 }
    );
  }

  if (!transcript.transcriptionText.trim()) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "EMPTY_TRANSCRIPT",
          message: "Transcript text is empty.",
        },
      },
      { status: 400 }
    );
  }

  const job = await enqueueJob({
    userId: authResult.user.id,
    transcriptId: transcript._id.toString(),
    type: "grammar_correction",
    payload: { mode: parsedBody.data.mode },
  });

  after(async () => {
    await processJob(job.id);
  });

  return NextResponse.json(
    {
      success: true,
      data: { job },
    },
    { status: 202 }
  );
}
