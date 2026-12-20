import { EventEmitter } from "node:events";
import type { JobRecord } from "@/types";

declare global {
  var voxnoteJobEvents: EventEmitter | undefined;
}

const emitter = globalThis.voxnoteJobEvents ?? new EventEmitter();
emitter.setMaxListeners(100);
globalThis.voxnoteJobEvents = emitter;

export function emitJobUpdate(job: JobRecord): void {
  emitter.emit(`job:${job.id}`, job);
}

export function subscribeToJob(
  jobId: string,
  listener: (job: JobRecord) => void
): () => void {
  const channel = `job:${jobId}`;
  emitter.on(channel, listener);
  return () => {
    emitter.off(channel, listener);
  };
}
