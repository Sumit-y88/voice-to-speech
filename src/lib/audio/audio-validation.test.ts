import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  MAX_AUDIO_FILE_SIZE_BYTES,
  mapMicrophoneError,
  validateAudioFile,
} from "./audio-validation.ts";

describe("validateAudioFile", () => {
  it("accepts valid mp3, wav, m4a, and webm files within size limit", () => {
    const validFiles = [
      { name: "meeting.mp3", type: "audio/mpeg", size: 1024 * 500 },
      { name: "voice.wav", type: "audio/wav", size: 1024 * 1024 },
      { name: "memo.m4a", type: "audio/mp4", size: 2048 },
      { name: "recording.webm", type: "audio/webm;codecs=opus", size: 4096 },
    ];

    for (const file of validFiles) {
      const result = validateAudioFile(file);
      assert.equal(result.valid, true, `Expected ${file.name} to be valid`);
    }
  });

  it("rejects empty files", () => {
    const result = validateAudioFile({
      name: "empty.mp3",
      type: "audio/mpeg",
      size: 0,
    });
    assert.equal(result.valid, false);
    assert.match(result.error ?? "", /empty/i);
  });

  it("rejects files exceeding 4.5 MB", () => {
    const result = validateAudioFile({
      name: "large.mp3",
      type: "audio/mpeg",
      size: MAX_AUDIO_FILE_SIZE_BYTES + 1,
    });
    assert.equal(result.valid, false);
    assert.match(result.error ?? "", /4\.5 MB/i);
  });

  it("rejects unsupported file extensions and MIME types", () => {
    const result = validateAudioFile({
      name: "document.pdf",
      type: "application/pdf",
      size: 5000,
    });
    assert.equal(result.valid, false);
    assert.match(result.error ?? "", /unsupported/i);
  });
});

describe("mapMicrophoneError", () => {
  it("maps NotAllowedError to a permission message", () => {
    const msg = mapMicrophoneError({ name: "NotAllowedError" });
    assert.match(msg, /denied/i);
  });

  it("maps NotFoundError to a missing device message", () => {
    const msg = mapMicrophoneError({ name: "NotFoundError" });
    assert.match(msg, /no microphone/i);
  });
});
