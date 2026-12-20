import mongoose from "mongoose";
import { NextResponse, after } from "next/server";
import { connectToDatabase } from "@/lib/db/mongoose";
import { TranscriptModel } from "@/models/transcript.model";
import { requireAuth } from "@/lib/auth/require-auth";
import {
  checkRateLimit,
  rateLimitExceededResponse,
} from "@/lib/security/rate-limit";
import { enqueueJob, processJob } from "@/lib/jobs/job-runner";

export async function POST(
  _request: Request,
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

  await connectToDatabase();
  const transcript = await TranscriptModel.findOne({
    _id: id,
    userId: authResult.user.id,
  });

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
          message: "Transcript text is empty and cannot be analyzed.",
        },
      },
      { status: 400 }
    );
  }

  if (
    transcript.aiStatus === "processing" &&
    Date.now() - transcript.updatedAt.getTime() < 2 * 60 * 1000
  ) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "AI_ALREADY_PROCESSING",
          message: "AI analysis is already in progress for this transcript.",
        },
      },
      { status: 409 }
    );
  }

  transcript.aiStatus = "processing";
  transcript.aiError = null;
  await transcript.save();

  const job = await enqueueJob({
    userId: authResult.user.id,
    transcriptId: transcript._id.toString(),
    type: "ai_analysis",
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
