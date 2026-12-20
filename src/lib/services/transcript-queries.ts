import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import {
  TranscriptModel,
  serializeTranscript,
} from "@/models/transcript.model";
import type { TranscriptRecord } from "@/types";

export async function getUserTranscripts(
  userId: string,
  options?: { favoriteOnly?: boolean; limit?: number }
): Promise<TranscriptRecord[]> {
  await connectToDatabase();

  const filter: Record<string, unknown> = { userId };
  if (options?.favoriteOnly) {
    filter.isFavorite = true;
  }

  const query = TranscriptModel.find(filter).sort({ createdAt: -1 });
  if (options?.limit) {
    query.limit(options.limit);
  }

  const docs = await query;
  return docs.map(serializeTranscript);
}

export async function getUserTranscriptById(
  userId: string,
  transcriptId: string
): Promise<TranscriptRecord | null> {
  if (!mongoose.Types.ObjectId.isValid(transcriptId)) {
    return null;
  }

  await connectToDatabase();
  const doc = await TranscriptModel.findOne({
    _id: transcriptId,
    userId,
  });

  return doc ? serializeTranscript(doc) : null;
}
