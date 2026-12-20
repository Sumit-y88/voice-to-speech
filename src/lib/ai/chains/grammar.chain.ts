import { getChatModel } from "@/lib/ai/llm";
import {
  englishConversionPrompt,
  grammarCorrectionPrompt,
} from "@/lib/ai/prompts";
import {
  grammarCorrectionOutputSchema,
  type CorrectionMode,
  type GrammarCorrectionOutput,
} from "@/lib/ai/schemas";
import { chunkTranscriptText } from "@/lib/ai/context";

export async function runGrammarCorrectionChain(
  transcriptText: string,
  mode: CorrectionMode = "english"
): Promise<GrammarCorrectionOutput> {
  const model = getChatModel(0.1);
  const structuredModel = model.withStructuredOutput(
    grammarCorrectionOutputSchema
  );
  const prompt =
    mode === "english" ? englishConversionPrompt : grammarCorrectionPrompt;
  const chain = prompt.pipe(structuredModel);

  const trimmed = transcriptText.trim();
  if (trimmed.length <= 16_000) {
    return chain.invoke({ transcript: trimmed });
  }

  const chunks = chunkTranscriptText(trimmed, 8_000, 0);
  const correctedChunks = await Promise.all(
    chunks.map((chunk) => chain.invoke({ transcript: chunk }))
  );

  return {
    correctedText: correctedChunks.map((c) => c.correctedText.trim()).join(" "),
  };
}
