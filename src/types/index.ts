export type TranscriptStatus = "pending" | "processing" | "completed" | "failed";
export type AIStatus = "idle" | "processing" | "completed" | "failed";
export type JobType = "ai_analysis" | "grammar_correction";
export type JobStatus = "queued" | "running" | "completed" | "failed";

export interface JobRecord {
  id: string;
  userId: string;
  transcriptId: string;
  type: JobType;
  status: JobStatus;
  progress: number;
  stage: string;
  error: string | null;
  attempts: number;
  createdAt: string;
  updatedAt: string;
}

export interface TranscriptSegment {
  id: number;
  start: number;
  end: number;
  text: string;
  speaker?: string | null;
}

export interface TranscriptSummary {
  shortSummary: string;
  detailedSummary: string;
  mainTopics: string[];
}

export interface KeyPoint {
  title: string;
  description: string;
}

export interface ActionItem {
  task: string;
  assignee: string | null;
  deadline: string | null;
  priority: "low" | "medium" | "high" | null;
}

export interface TranscriptRecord {
  id: string;
  userId: string;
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
  createdAt: string;
  updatedAt: string;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;
