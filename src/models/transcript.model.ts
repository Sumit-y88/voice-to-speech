import mongoose, { Schema, type Document, type Model } from "mongoose";
import type {
  ActionItem,
  AIStatus,
  KeyPoint,
  TranscriptRecord,
  TranscriptSegment,
  TranscriptStatus,
  TranscriptSummary,
} from "@/types";

export interface ITranscript extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  title: string;
  originalFileName?: string;
  originalText: string;
  transcriptionText: string;
  correctedText?: string | null;
  language: string;
  duration: number;
  segments: TranscriptSegment[];
  summary: TranscriptSummary | null;
  keyPoints: KeyPoint[];
  actionItems: ActionItem[];
  status: TranscriptStatus;
  aiStatus: AIStatus;
  aiError?: string | null;
  isFavorite: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const segmentSchema = new Schema<TranscriptSegment>(
  {
    id: { type: Number, required: true },
    start: { type: Number, required: true, min: 0 },
    end: { type: Number, required: true, min: 0 },
    text: { type: String, required: true },
    speaker: { type: String, default: null },
  },
  { _id: false }
);

const summarySchema = new Schema<TranscriptSummary>(
  {
    shortSummary: { type: String, required: true },
    detailedSummary: { type: String, required: true },
    mainTopics: { type: [String], default: [] },
  },
  { _id: false }
);

const keyPointSchema = new Schema<KeyPoint>(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
  },
  { _id: false }
);

const actionItemSchema = new Schema<ActionItem>(
  {
    task: { type: String, required: true },
    assignee: { type: String, default: null },
    deadline: { type: String, default: null },
    priority: {
      type: String,
      enum: ["low", "medium", "high", null],
      default: null,
    },
  },
  { _id: false }
);

const transcriptSchema = new Schema<ITranscript>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
      default: "Untitled Transcript",
    },
    originalFileName: {
      type: String,
      trim: true,
    },
    originalText: {
      type: String,
      default: "",
    },
    transcriptionText: {
      type: String,
      default: "",
    },
    correctedText: {
      type: String,
      default: null,
    },
    language: {
      type: String,
      default: "en",
      trim: true,
      lowercase: true,
    },
    duration: {
      type: Number,
      default: 0,
      min: 0,
    },
    segments: {
      type: [segmentSchema],
      default: [],
    },
    summary: {
      type: summarySchema,
      default: null,
    },
    keyPoints: {
      type: [keyPointSchema],
      default: [],
    },
    actionItems: {
      type: [actionItemSchema],
      default: [],
    },
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed"],
      default: "completed",
    },
    aiStatus: {
      type: String,
      enum: ["idle", "processing", "completed", "failed"],
      default: "idle",
    },
    aiError: {
      type: String,
      default: null,
    },
    isFavorite: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

transcriptSchema.index({ userId: 1, createdAt: -1 });
transcriptSchema.index({ userId: 1, isFavorite: 1, createdAt: -1 });
transcriptSchema.index(
  { title: "text", transcriptionText: "text" },
  { language_override: "textSearchLanguage" }
);

export const TranscriptModel: Model<ITranscript> =
  mongoose.models.Transcript ??
  mongoose.model<ITranscript>("Transcript", transcriptSchema);

/**
 * Serializes a Mongoose Transcript document into a plain JSON-safe TranscriptRecord.
 */
export function serializeTranscript(doc: ITranscript): TranscriptRecord {
  return {
    id: doc._id.toString(),
    userId: doc.userId.toString(),
    title: doc.title,
    originalFileName: doc.originalFileName,
    originalText: doc.originalText,
    transcriptionText: doc.transcriptionText,
    correctedText: doc.correctedText ?? null,
    language: doc.language,
    duration: doc.duration,
    segments: doc.segments.map((s) => ({
      id: s.id,
      start: s.start,
      end: s.end,
      text: s.text,
      ...(s.speaker ? { speaker: s.speaker } : {}),
    })),
    summary: doc.summary
      ? {
          shortSummary: doc.summary.shortSummary,
          detailedSummary: doc.summary.detailedSummary,
          mainTopics: [...doc.summary.mainTopics],
        }
      : null,
    keyPoints: doc.keyPoints.map((kp) => ({
      title: kp.title,
      description: kp.description,
    })),
    actionItems: doc.actionItems.map((ai) => ({
      task: ai.task,
      assignee: ai.assignee ?? null,
      deadline: ai.deadline ?? null,
      priority: ai.priority ?? null,
    })),
    status: doc.status,
    aiStatus: doc.aiStatus,
    aiError: doc.aiError ?? null,
    isFavorite: doc.isFavorite,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}
