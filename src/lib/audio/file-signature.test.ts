import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { hasValidAudioSignature } from "./file-signature.ts";

describe("hasValidAudioSignature", () => {
  it("accepts valid WAV, MP3 (ID3), WebM, OGG, and M4A headers", () => {
    const wav = new Uint8Array([
      0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x41, 0x56, 0x45,
    ]);
    const id3 = new Uint8Array([0x49, 0x44, 0x33, 3, 0, 0, 0, 0, 0, 0, 0, 0]);
    const webm = new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0, 0, 0, 0, 0, 0, 0, 0]);
    const ogg = new Uint8Array([0x4f, 0x67, 0x67, 0x53, 0, 0, 0, 0, 0, 0, 0, 0]);
    const m4a = new Uint8Array([0, 0, 0, 0x20, 0x66, 0x74, 0x79, 0x70, 0x4d, 0x34, 0x41, 0x20]);

    assert.equal(hasValidAudioSignature(wav), true);
    assert.equal(hasValidAudioSignature(id3), true);
    assert.equal(hasValidAudioSignature(webm), true);
    assert.equal(hasValidAudioSignature(ogg), true);
    assert.equal(hasValidAudioSignature(m4a), true);
  });

  it("rejects non-audio payloads such as plain text or PDFs", () => {
    const pdf = new TextEncoder().encode("%PDF-1.7 fake audio file");
    const text = new TextEncoder().encode("hello world this is text");
    assert.equal(hasValidAudioSignature(pdf), false);
    assert.equal(hasValidAudioSignature(text), false);
  });
});
