import { z } from "zod";

export const summaryOutputSchema = z.object({
  shortSummary: z
    .string()
    .describe("A concise 1-2 sentence executive summary of the transcript."),
  detailedSummary: z
    .string()
    .describe("A clear paragraph summarizing the main discussion and outcomes."),
  mainTopics: z
    .array(z.string())
    .describe("Up to 6 short topic tags covered in the transcript."),
});

export const keyPointsOutputSchema = z.object({
  keyPoints: z
    .array(
      z.object({
        title: z.string().describe("Short 2-5 word heading for the key point."),
        description: z
          .string()
          .describe("Concise explanation grounded in the transcript."),
      })
    )
    .describe("Important takeaways and decisions mentioned in the transcript."),
});

export const actionItemsOutputSchema = z.object({
  actionItems: z
    .array(
      z.object({
        task: z.string().describe("Specific task or follow-up mentioned."),
        assignee: z
          .string()
          .nullable()
          .describe(
            "Person assigned to the task, or null if not explicitly mentioned."
          ),
        deadline: z
          .string()
          .nullable()
          .describe(
            "Mentioned due date or timeframe, or null if not explicitly mentioned."
          ),
        priority: z
          .enum(["low", "medium", "high"])
          .nullable()
          .describe(
            "Priority only if explicitly supported by the conversation, otherwise null."
          ),
      })
    )
    .describe("Concrete action items extracted from the transcript."),
});

export const qaRequestSchema = z.object({
  question: z
    .string()
    .trim()
    .min(1, "Please enter a question.")
    .max(1000, "Question is too long."),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(2000),
      })
    )
    .max(10)
    .optional(),
});

export const correctionModeSchema = z.enum(["english", "same-language"]);
export type CorrectionMode = z.infer<typeof correctionModeSchema>;

export const correctRequestSchema = z.object({
  mode: correctionModeSchema.default("english"),
});

export const grammarCorrectionOutputSchema = z.object({
  correctedText: z
    .string()
    .describe(
      "The well-grammatical corrected version of the transcript preserving original meaning, facts, and names."
    ),
});

export type SummaryOutput = z.infer<typeof summaryOutputSchema>;
export type KeyPointsOutput = z.infer<typeof keyPointsOutputSchema>;
export type ActionItemsOutput = z.infer<typeof actionItemsOutputSchema>;
export type GrammarCorrectionOutput = z.infer<
  typeof grammarCorrectionOutputSchema
>;
