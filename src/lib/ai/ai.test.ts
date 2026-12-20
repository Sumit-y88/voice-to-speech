import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  chunkTranscriptText,
  retrieveRelevantChunks,
  selectTranscriptContext,
} from "./context.ts";
import { actionItemsOutputSchema, qaRequestSchema } from "./schemas.ts";

describe("AI context selection", () => {
  it("returns short transcripts unchanged", () => {
    const text = "Short meeting transcript.";
    assert.equal(selectTranscriptContext(text, "meeting"), text);
  });

  it("chunks very long text and selects relevant chunks", () => {
    const filler = "General discussion about weather and coffee. ".repeat(900);
    const target = "Rahul was assigned to complete the frontend by Friday.";
    const longText = `${filler}\n${target}\n${filler}`;

    const chunks = chunkTranscriptText(longText, 2000, 200);
    assert.ok(chunks.length > 1);

    const selected = selectTranscriptContext(
      longText,
      "What deadline was assigned to Rahul?"
    );
    assert.match(selected, /Rahul/);
    assert.ok(selected.length < longText.length);
  });

  it("ranks chunks by TF-IDF cosine similarity", () => {
    const chunks = [
      "We talked about lunch and coffee breaks.",
      "Database migration to MongoDB Atlas is scheduled for Tuesday.",
      "More general chit-chat about office chairs.",
    ];
    const top = retrieveRelevantChunks(chunks, "When is the MongoDB migration?", 1);
    assert.equal(top.length, 1);
    assert.match(top[0], /MongoDB Atlas/);
  });
});

describe("AI Zod schemas", () => {
  it("allows nullable assignee, deadline, and priority in actionItems", () => {
    const parsed = actionItemsOutputSchema.safeParse({
      actionItems: [
        {
          task: "Review PR",
          assignee: null,
          deadline: null,
          priority: null,
        },
      ],
    });
    assert.equal(parsed.success, true);
  });

  it("rejects empty QA questions", () => {
    const parsed = qaRequestSchema.safeParse({ question: "   " });
    assert.equal(parsed.success, false);
  });
});
