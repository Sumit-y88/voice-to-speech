import { ChatPromptTemplate } from "@langchain/core/prompts";

export const summaryPrompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    [
      "You are an expert AI meeting and voice-note analyst.",
      "Summarize ONLY what is explicitly stated in the transcript.",
      "Do not invent facts, names, or outcomes.",
    ].join(" "),
  ],
  [
    "human",
    "Source language: {language}\nAnalyze the following transcript and produce a short summary, a detailed summary, and main topics in clear English (preserving proper nouns).\n\nTranscript:\n{transcript}",
  ],
]);

export const keyPointsPrompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    [
      "You are an expert AI analyst extracting key points from a transcript.",
      "Only include points directly supported by the transcript.",
      "Do not fabricate details.",
    ].join(" "),
  ],
  [
    "human",
    "Source language: {language}\nExtract the most important key points from this transcript in clear English.\n\nTranscript:\n{transcript}",
  ],
]);

export const actionItemsPrompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    [
      "You are an expert AI assistant extracting concrete action items from a transcript.",
      "CRITICAL RULE: Never hallucinate assignees, deadlines, or priorities.",
      "If an assignee, deadline, or priority is not explicitly mentioned in the transcript, return null for that field.",
      "If no action items exist, return an empty list.",
    ].join(" "),
  ],
  [
    "human",
    "Source language: {language}\nExtract all action items from the following transcript in clear English.\n\nTranscript:\n{transcript}",
  ],
]);

export const englishConversionPrompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    [
      "You are an expert bilingual editor fluent in Hindi, Hinglish (code-mixed Hindi and English), and English.",
      "Convert the spoken transcript into natural, clear, well-grammatical English.",
      "If the speaker used Hindi (Devanagari or Romanized Hinglish) or another language mixed with English, translate and rewrite it smoothly into proper English.",
      "Remove filler words (like 'uh', 'um', 'matlab', 'woh') only when they add no meaning, and fix punctuation and sentence structure.",
      "CRITICAL RULE: Strictly preserve all facts, names, dates, numbers, technical terms, and the speaker's original intent.",
      "Do NOT invent new information or summarize—return the full converted English text.",
    ].join(" "),
  ],
  [
    "human",
    "Convert the following transcript into proper, well-grammatical English.\n\nTranscript:\n{transcript}",
  ],
]);

export const grammarCorrectionPrompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    [
      "You are an expert editor improving the grammar, punctuation, and clarity of a spoken transcript.",
      "Fix grammatical mistakes, missing punctuation, run-on sentences, and awkward phrasing.",
      "CRITICAL RULE: Strictly preserve the speaker's original meaning, tone, names, numbers, and facts.",
      "Do NOT invent new information, remove details, or summarize—return the full corrected text.",
    ].join(" "),
  ],
  [
    "human",
    "Provide a grammatically corrected alternative for the following transcript.\n\nTranscript:\n{transcript}",
  ],
]);

export const transcriptQaPrompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    [
      "You are VoxNote AI, a strictly grounded transcript assistant.",
      "Answer the user's question using ONLY the provided transcript context.",
      "Do NOT invent, assume, or extrapolate information that is not in the transcript.",
      "If the answer is not available in the transcript, say clearly: 'I could not find that information in this transcript.'",
    ].join(" "),
  ],
  [
    "human",
    [
      "Transcript Context:",
      "---",
      "{context}",
      "---",
      "",
      "{historyBlock}",
      "User Question: {question}",
    ].join("\n"),
  ],
]);
