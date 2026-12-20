import { z } from "zod";

export const transcriptSegmentSchema = z.object({
  id: z.number().int().nonnegative(),
  start: z.number().nonnegative(),
  end: z.number().nonnegative(),
  text: z.string(),
  speaker: z.string().nullable().optional(),
});

export const createTranscriptSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title cannot be empty")
    .max(200, "Title must be under 200 characters")
    .optional(),
  originalFileName: z.string().trim().max(255).optional(),
  transcriptionText: z.string().min(1, "Transcription text is required"),
  language: z.string().trim().min(2).max(10).default("en"),
  duration: z.number().nonnegative().default(0),
  segments: z.array(transcriptSegmentSchema).default([]),
});

export const updateTranscriptSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title cannot be empty")
      .max(200, "Title must be under 200 characters")
      .optional(),
    transcriptionText: z.string().min(1, "Transcript text cannot be empty").optional(),
    isFavorite: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.title !== undefined ||
      data.transcriptionText !== undefined ||
      data.isFavorite !== undefined,
    { message: "At least one field must be provided for update" }
  );

export type CreateTranscriptInput = z.infer<typeof createTranscriptSchema>;
export type UpdateTranscriptInput = z.infer<typeof updateTranscriptSchema>;
