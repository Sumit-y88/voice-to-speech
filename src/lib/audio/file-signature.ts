/**
 * Inspects leading magic bytes of an uploaded buffer to ensure it matches
 * a known audio container signature rather than trusting file extensions alone.
 */
export function hasValidAudioSignature(bytes: Uint8Array): boolean {
  if (bytes.length < 12) return false;

  // WAV: "RIFF" ... "WAVE"
  const isRiffWave =
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x41 &&
    bytes[10] === 0x56 &&
    bytes[11] === 0x45;
  if (isRiffWave) return true;

  // MP3 with ID3v2 header: "ID3"
  const isId3 = bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33;
  if (isId3) return true;

  // MP3 / MPEG raw frame sync: 0xFF 0xE0..0xFF
  const isMpegSync = bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0;
  if (isMpegSync) return true;

  // WebM / Matroska EBML header: 0x1A 0x45 0xDF 0xA3
  const isWebm =
    bytes[0] === 0x1a &&
    bytes[1] === 0x45 &&
    bytes[2] === 0xdf &&
    bytes[3] === 0xa3;
  if (isWebm) return true;

  // OGG: "OggS"
  const isOgg =
    bytes[0] === 0x4f &&
    bytes[1] === 0x67 &&
    bytes[2] === 0x67 &&
    bytes[3] === 0x53;
  if (isOgg) return true;

  // MP4 / M4A: "ftyp" at offset 4
  const isFtyp =
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70;
  if (isFtyp) return true;

  // FLAC: "fLaC"
  const isFlac =
    bytes[0] === 0x66 &&
    bytes[1] === 0x4c &&
    bytes[2] === 0x61 &&
    bytes[3] === 0x43;
  if (isFlac) return true;

  return false;
}
