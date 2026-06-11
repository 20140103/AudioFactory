/** Encode audio bytes to base64 for D1 storage */
export function encodeAudioBase64(data: ArrayBuffer | Uint8Array | Buffer): string {
  const buffer = Buffer.isBuffer(data)
    ? data
    : Buffer.from(data instanceof ArrayBuffer ? new Uint8Array(data) : data)
  return buffer.toString("base64")
}

/** Decode base64 from D1 to raw bytes */
export function decodeAudioBase64(base64: string): Uint8Array {
  return new Uint8Array(Buffer.from(base64, "base64"))
}

export function mimeForFormat(format: string): string {
  const map: Record<string, string> = {
    mp3: "audio/mpeg",
    wav: "audio/wav",
    ogg: "audio/ogg",
    webm: "audio/webm",
  }
  return map[format.toLowerCase()] ?? `audio/${format}`
}

/** D1 row size guard (~2MB raw audio ≈ 2.7MB base64) */
export const MAX_D1_AUDIO_BYTES = 2 * 1024 * 1024
