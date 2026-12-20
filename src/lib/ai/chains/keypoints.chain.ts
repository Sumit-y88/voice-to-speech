import { getChatModel } from "@/lib/ai/llm";
import { keyPointsPrompt } from "@/lib/ai/prompts";
import {
  keyPointsOutputSchema,
  type KeyPointsOutput,
} from "@/lib/ai/schemas";
import { selectTranscriptContext } from "@/lib/ai/context";

export async function runKeyPointsChain(
  transcriptText: string,
  language = "en"
): Promise<KeyPointsOutput> {
  const model = getChatModel(0.1);
  const structuredModel = model.withStructuredOutput(keyPointsOutputSchema);
  const chain = keyPointsPrompt.pipe(structuredModel);

  const context = selectTranscriptContext(transcriptText);
  return chain.invoke({ transcript: context, language });
}
