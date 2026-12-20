import { ChatGroq } from "@langchain/groq";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import type { BaseChatModel } from "@langchain/core/language_models/chat_models";

export class AIConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AIConfigurationError";
  }
}

/**
 * Instantiates the configured LangChain chat model from server environment variables.
 * Supports "groq" (default) and "gemini".
 */
export function getChatModel(temperature = 0.1): BaseChatModel {
  const provider = (process.env.CHAT_MODEL_PROVIDER || "groq")
    .trim()
    .toLowerCase();

  if (provider === "gemini" || provider === "google") {
    const apiKey = process.env.CHAT_MODEL_API_KEY;
    if (!apiKey) {
      throw new AIConfigurationError(
        "Missing CHAT_MODEL_API_KEY for Gemini chat model."
      );
    }

    return new ChatGoogleGenerativeAI({
      apiKey,
      model: process.env.CHAT_MODEL_NAME || "gemini-2.5-flash",
      temperature,
    });
  }

  if (provider === "groq") {
    const apiKey = process.env.CHAT_MODEL_API_KEY || process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new AIConfigurationError(
        "Missing CHAT_MODEL_API_KEY (or GROQ_API_KEY) for Groq chat model."
      );
    }

    return new ChatGroq({
      apiKey,
      model: process.env.CHAT_MODEL_NAME || "openai/gpt-oss-20b",
      temperature,
    });
  }

  throw new AIConfigurationError(
    `Unsupported CHAT_MODEL_PROVIDER "${provider}". Use "groq" or "gemini".`
  );
}
