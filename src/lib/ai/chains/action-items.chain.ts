import { getChatModel } from "@/lib/ai/llm";
import { actionItemsPrompt } from "@/lib/ai/prompts";
import {
  actionItemsOutputSchema,
  type ActionItemsOutput,
} from "@/lib/ai/schemas";
import { selectTranscriptContext } from "@/lib/ai/context";

export async function runActionItemsChain(
  transcriptText: string,
  language = "en"
): Promise<ActionItemsOutput> {
  const model = getChatModel(0);
  const structuredModel = model.withStructuredOutput(actionItemsOutputSchema);
  const chain = actionItemsPrompt.pipe(structuredModel);

  const context = selectTranscriptContext(transcriptText);
  return chain.invoke({ transcript: context, language });
}
