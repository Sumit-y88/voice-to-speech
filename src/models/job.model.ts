import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { JobRecord, JobStatus, JobType } from "@/types";

export interface IJob extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  transcriptId: mongoose.Types.ObjectId;
  type: JobType;
  status: JobStatus;
  progress: number;
  stage: string;
  payload: Record<string, unknown>;
  error: string | null;
  attempts: number;
  startedAt: Date | null;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const jobSchema = new Schema<IJob>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    transcriptId: {
      type: Schema.Types.ObjectId,
      ref: "Transcript",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["ai_analysis", "grammar_correction"],
      required: true,
    },
    status: {
      type: String,
      enum: ["queued", "running", "completed", "failed"],
      default: "queued",
      index: true,
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    stage: {
      type: String,
      default: "Queued",
    },
    payload: {
      type: Schema.Types.Mixed,
      default: {},
    },
    error: {
      type: String,
      default: null,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    startedAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

jobSchema.index({ userId: 1, transcriptId: 1, createdAt: -1 });

export const JobModel: Model<IJob> =
  mongoose.models.Job ?? mongoose.model<IJob>("Job", jobSchema);

export function serializeJob(doc: IJob): JobRecord {
  return {
    id: doc._id.toString(),
    userId: doc.userId.toString(),
    transcriptId: doc.transcriptId.toString(),
    type: doc.type,
    status: doc.status,
    progress: doc.progress,
    stage: doc.stage,
    error: doc.error ?? null,
    attempts: doc.attempts,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}
