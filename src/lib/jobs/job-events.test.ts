import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { emitJobUpdate, subscribeToJob } from "./job-events.ts";
import type { JobRecord } from "../../types/index.ts";

describe("jobEvents bus", () => {
  it("delivers live progress updates to subscribed listeners and unsubscribes cleanly", () => {
    const received: number[] = [];
    const unsubscribe = subscribeToJob("job-123", (job) => {
      received.push(job.progress);
    });

    const baseJob: JobRecord = {
      id: "job-123",
      userId: "user-1",
      transcriptId: "tx-1",
      type: "ai_analysis",
      status: "running",
      progress: 25,
      stage: "Generating AI summary...",
      error: null,
      attempts: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    emitJobUpdate(baseJob);
    emitJobUpdate({ ...baseJob, progress: 80, stage: "Extracting action items..." });
    unsubscribe();
    emitJobUpdate({ ...baseJob, progress: 100, status: "completed" });

    assert.deepEqual(received, [25, 80]);
  });
});
