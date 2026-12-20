import { StringOutputParser } from "@langchain/core/output_parsers";
import { getChatModel } from "@/lib/ai/llm";
import { transcriptQaPrompt } from "@/lib/ai/prompts";
import { selectTranscriptContext } from "@/lib/ai/context";

export interface QaHistoryTurn {
  role: "user" | "assistant";
  content: string;
}

export async function runTranscriptQaChain(params: {
  transcriptText: string;
  question: string;
  history?: QaHistoryTurn[];
}): Promise<string> {
  const model = getChatModel(0.1);
  const parser = new StringOutputParser();
  const chain = transcriptQaPrompt.pipe(model).pipe(parser);

  const context = selectTranscriptContext(params.transcriptText, params.question);
  const historyBlock =
    params.history && params.history.length > 0
      ? `Recent Conversation:\n${params.history
          .map((turn) => `${turn.role === "user" ? "User" : "Assistant"}: ${turn.content}`)
          .join("\n")}\n\n`
      : "";

  const answer = await chain.invoke({
    context,
    historyBlock,
    question: params.question,
  });

  return answer.trim();
}
