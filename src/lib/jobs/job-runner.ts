import { connectToDatabase } from "@/lib/db/mongoose";
import { JobModel, serializeJob } from "@/models/job.model";
import { TranscriptModel } from "@/models/transcript.model";
import { AIConfigurationError } from "@/lib/ai/llm";
import { runSummaryChain } from "@/lib/ai/chains/summary.chain";
import { runKeyPointsChain } from "@/lib/ai/chains/keypoints.chain";
import { runActionItemsChain } from "@/lib/ai/chains/action-items.chain";
import { runGrammarCorrectionChain } from "@/lib/ai/chains/grammar.chain";
import type { CorrectionMode } from "@/lib/ai/schemas";
import type { JobRecord, JobType } from "@/types";
import { emitJobUpdate } from "@/lib/jobs/job-events";

function formatJobErrorMessage(error: unknown): string {
  if (error instanceof AIConfigurationError) {
    return error.message;
  }

  const rawMsg = error instanceof Error ? error.message : "";
  if (/401|403|api key|unauthorized|invalid_api_key/i.test(rawMsg)) {
    return "AI provider authentication failed. Please check CHAT_MODEL_API_KEY and CHAT_MODEL_PROVIDER in .env.";
  }
  if (/404|model.*not found|does not exist/i.test(rawMsg)) {
    return "The configured CHAT_MODEL_NAME was not found for CHAT_MODEL_PROVIDER. Check your .env settings.";
  }
  if (/429|rate limit|quota/i.test(rawMsg)) {
    return "AI provider rate limit or quota exceeded. Please try again shortly.";
  }
  return "Background job failed. You can retry without re-uploading your audio.";
}

async function updateProgress(
  jobId: string,
  progress: number,
  stage: string
): Promise<void> {
  const updated = await JobModel.findByIdAndUpdate(
    jobId,
    { $set: { progress, stage } },
    { returnDocument: "after" }
  );
  if (updated) {
    emitJobUpdate(serializeJob(updated));
  }
}

export async function enqueueJob(params: {
  userId: string;
  transcriptId: string;
  type: JobType;
  payload?: Record<string, unknown>;
}): Promise<JobRecord> {
  await connectToDatabase();

  const created = await JobModel.create({
    userId: params.userId,
    transcriptId: params.transcriptId,
    type: params.type,
    status: "queued",
    progress: 5,
    stage: "Queued",
    payload: params.payload ?? {},
  });

  const serialized = serializeJob(created);
  emitJobUpdate(serialized);
  return serialized;
}

/**
 * Executes a queued background job step-by-step and emits live progress updates.
 */
export async function processJob(jobId: string): Promise<void> {
  await connectToDatabase();

  const job = await JobModel.findOneAndUpdate(
    { _id: jobId, status: "queued" },
    {
      $set: {
        status: "running",
        startedAt: new Date(),
        progress: 15,
        stage: "Initializing worker...",
      },
      $inc: { attempts: 1 },
    },
    { returnDocument: "after" }
  );

  if (!job) {
    return;
  }

  emitJobUpdate(serializeJob(job));

  try {
    const transcript = await TranscriptModel.findOne({
      _id: job.transcriptId,
      userId: job.userId,
    });

    if (!transcript) {
      throw new Error("Transcript not found for background job.");
    }

    const lang = transcript.language || "en";

    if (job.type === "ai_analysis") {
      await updateProgress(jobId, 25, "Generating AI summary...");
      const summaryResult = await runSummaryChain(
        transcript.transcriptionText,
        lang
      );

      await updateProgress(jobId, 55, "Extracting key points...");
      const keyPointsResult = await runKeyPointsChain(
        transcript.transcriptionText,
        lang
      );

      await updateProgress(jobId, 80, "Extracting action items...");
      const actionItemsResult = await runActionItemsChain(
        transcript.transcriptionText,
        lang
      );

      await updateProgress(jobId, 95, "Saving AI insights...");
      transcript.summary = summaryResult;
      transcript.keyPoints = keyPointsResult.keyPoints;
      transcript.actionItems = actionItemsResult.actionItems;
      transcript.aiStatus = "completed";
      transcript.aiError = null;
      await transcript.save();
    } else if (job.type === "grammar_correction") {
      const mode: CorrectionMode =
        job.payload?.mode === "same-language" ? "same-language" : "english";

      await updateProgress(
        jobId,
        35,
        mode === "english"
          ? "Converting to proper English..."
          : "Fixing grammar..."
      );

      const result = await runGrammarCorrectionChain(
        transcript.transcriptionText,
        mode
      );

      await updateProgress(jobId, 90, "Saving corrected alternative...");
      transcript.correctedText = result.correctedText;
      await transcript.save();
    }

    const completed = await JobModel.findByIdAndUpdate(
      jobId,
      {
        $set: {
          status: "completed",
          progress: 100,
          stage: "Completed",
          completedAt: new Date(),
          error: null,
        },
      },
      { returnDocument: "after" }
    );

    if (completed) {
      emitJobUpdate(serializeJob(completed));
    }
  } catch (error) {
    console.error(`[Background Job Error: ${jobId}]`, error);
    const message = formatJobErrorMessage(error);

    if (job.type === "ai_analysis") {
      await TranscriptModel.findByIdAndUpdate(job.transcriptId, {
        $set: { aiStatus: "failed", aiError: message },
      }).catch(() => {});
    }

    const failed = await JobModel.findByIdAndUpdate(
      jobId,
      {
        $set: {
          status: "failed",
          stage: "Failed",
          error: message,
          completedAt: new Date(),
        },
      },
      { returnDocument: "after" }
    );

    if (failed) {
      emitJobUpdate(serializeJob(failed));
    }
  }
}
