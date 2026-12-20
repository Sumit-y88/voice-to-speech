import { getChatModel } from "@/lib/ai/llm";
import { summaryPrompt } from "@/lib/ai/prompts";
import { summaryOutputSchema, type SummaryOutput } from "@/lib/ai/schemas";
import { selectTranscriptContext } from "@/lib/ai/context";

export async function runSummaryChain(
  transcriptText: string,
  language = "en"
): Promise<SummaryOutput> {
  const model = getChatModel(0.1);
  const structuredModel = model.withStructuredOutput(summaryOutputSchema);
  const chain = summaryPrompt.pipe(structuredModel);

  const context = selectTranscriptContext(transcriptText);
  return chain.invoke({ transcript: context, language });
}
