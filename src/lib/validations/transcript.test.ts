import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  createTranscriptSchema,
  updateTranscriptSchema,
} from "./transcript.ts";

describe("transcript validation schemas", () => {
  it("validates a valid createTranscript payload", () => {
    const parsed = createTranscriptSchema.safeParse({
      transcriptionText: "Meeting notes here.",
      language: "en",
      duration: 42,
      segments: [{ id: 0, start: 0, end: 5, text: "Meeting notes here." }],
    });

    assert.equal(parsed.success, true);
  });

  it("rejects createTranscript payload with empty transcriptionText", () => {
    const parsed = createTranscriptSchema.safeParse({
      transcriptionText: "",
    });
    assert.equal(parsed.success, false);
  });

  it("rejects updateTranscript payload when no fields are provided", () => {
    const parsed = updateTranscriptSchema.safeParse({});
    assert.equal(parsed.success, false);
  });

  it("accepts partial updateTranscript payload with isFavorite", () => {
    const parsed = updateTranscriptSchema.safeParse({ isFavorite: true });
    assert.equal(parsed.success, true);
  });
});
