import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongoose";
import { JobModel, serializeJob } from "@/models/job.model";
import { requireAuth } from "@/lib/auth/require-auth";
import { subscribeToJob } from "@/lib/jobs/job-events";
import type { JobRecord } from "@/types";

export async function GET(
  request: Request,
  context: { params: Promise<{ jobId: string }> }
) {
  const authResult = await requireAuth();
  if (!authResult.ok) return authResult.response;

  const { jobId } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(jobId)) {
    return NextResponse.json(
      {
        success: false,
        error: { code: "INVALID_ID", message: "Invalid job ID." },
      },
      { status: 400 }
    );
  }

  await connectToDatabase();
  const initialDoc = await JobModel.findOne({
    _id: jobId,
    userId: authResult.user.id,
  });

  if (!initialDoc) {
    return NextResponse.json(
      {
        success: false,
        error: { code: "NOT_FOUND", message: "Job not found." },
      },
      { status: 404 }
    );
  }

  const encoder = new TextEncoder();
  const initialJob = serializeJob(initialDoc);

  const stream = new ReadableStream({
    start(controller) {
      let closed = false;
      let unsubscribe: (() => void) | null = null;
      let pollTimer: ReturnType<typeof setInterval> | null = null;

      const cleanup = () => {
        if (closed) return;
        closed = true;
        if (unsubscribe) unsubscribe();
        if (pollTimer) clearInterval(pollTimer);
        try {
          controller.close();
        } catch {
          // Ignore already-closed stream
        }
      };

      const sendEvent = (job: JobRecord) => {
        if (closed) return;
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(job)}\n\n`)
        );
        if (job.status === "completed" || job.status === "failed") {
          cleanup();
        }
      };

      sendEvent(initialJob);
      if (initialJob.status === "completed" || initialJob.status === "failed") {
        return;
      }

      unsubscribe = subscribeToJob(jobId, sendEvent);

      // Fallback poll for serverless/multi-worker consistency
      let lastSignature = `${initialJob.status}:${initialJob.progress}:${initialJob.stage}`;
      pollTimer = setInterval(async () => {
        if (closed) return;
        try {
          const latest = await JobModel.findOne({
            _id: jobId,
            userId: authResult.user.id,
          });
          if (!latest) {
            cleanup();
            return;
          }
          const serialized = serializeJob(latest);
          const signature = `${serialized.status}:${serialized.progress}:${serialized.stage}`;
          if (signature !== lastSignature) {
            lastSignature = signature;
            sendEvent(serialized);
          }
        } catch {
          // Ignore transient poll errors
        }
      }, 1000);

      request.signal.addEventListener("abort", cleanup);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
