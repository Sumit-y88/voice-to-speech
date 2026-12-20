import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  normalizeGroqTranscription,
  TranscriptionServiceError,
} from "./transcription.service.ts";

describe("normalizeGroqTranscription", () => {
  it("normalizes verbose_json payload with segments, language, and duration", () => {
    const result = normalizeGroqTranscription({
      text: "  Hello world. This is a test. ",
      language: "EN",
      duration: 12.6,
      segments: [
        { id: 0, start: 0, end: 2.5, text: " Hello world. " },
        { id: 1, start: 2.5, end: 5.0, text: " This is a test. " },
      ],
    });

    assert.equal(result.text, "Hello world. This is a test.");
    assert.equal(result.language, "en");
    assert.equal(result.duration, 13);
    assert.equal(result.segments.length, 2);
    assert.equal(result.segments[0].text, "Hello world.");
  });

  it("provides safe defaults when optional metadata is missing", () => {
    const result = normalizeGroqTranscription({
      text: "Simple transcript",
    });

    assert.equal(result.text, "Simple transcript");
    assert.equal(result.language, "en");
    assert.equal(result.duration, 0);
    assert.deepEqual(result.segments, []);
  });

  it("throws TranscriptionServiceError on invalid provider payloads", () => {
    assert.throws(
      () => normalizeGroqTranscription(null),
      (err: unknown) =>
        err instanceof TranscriptionServiceError &&
        err.code === "PROVIDER_INVALID_RESPONSE"
    );
  });
});
