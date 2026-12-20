import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { formatTranscriptAsTxt } from "./transcript-export.ts";

describe("formatTranscriptAsTxt", () => {
  it("formats transcript, corrected text, summary, key points, and action items", () => {
    const output = formatTranscriptAsTxt({
      title: "Sprint Planning",
      language: "en",
      duration: 125,
      createdAt: "2026-12-17T10:00:00.000Z",
      transcriptionText: "We will ship on Friday.",
      correctedText: "We will ship the release on Friday.",
      summary: {
        shortSummary: "Team agreed to ship Friday.",
        detailedSummary: "Detailed discussion of release readiness.",
        mainTopics: ["Release", "Testing"],
      },
      keyPoints: [{ title: "Deadline", description: "Friday release." }],
      actionItems: [
        {
          task: "Run regression suite",
          assignee: "Rahul",
          deadline: "Thursday",
          priority: "high",
        },
      ],
    });

    assert.match(output, /Sprint Planning/);
    assert.match(output, /=== TRANSCRIPT ===/);
    assert.match(output, /=== CORRECTED ALTERNATIVE ===/);
    assert.match(output, /=== AI SUMMARY ===/);
    assert.match(output, /=== KEY POINTS ===/);
    assert.match(output, /=== ACTION ITEMS ===/);
    assert.match(output, /Rahul/);
  });
});
