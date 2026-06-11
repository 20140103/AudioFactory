import { zipSync } from "fflate"
import { decodeAudioBase64 } from "./base64"

export interface ZipAudioEntry {
  id: string
  title: string
  format: string
  content_base64: string
}

function safeFilename(title: string, format: string, id: string): string {
  const sanitized =
    title
      .trim()
      .replace(/[/\\?%*:|"<>]/g, "_")
      .replace(/\s+/g, " ")
      .slice(0, 80) || id
  const ext = format.toLowerCase() || "mp3"
  return `${sanitized}.${ext}`
}

export function createAudioZip(files: ZipAudioEntry[]): Uint8Array {
  const entries: Record<string, Uint8Array> = {}
  const usedNames = new Set<string>()

  for (const file of files) {
    let name = safeFilename(file.title, file.format, file.id)
    if (usedNames.has(name)) {
      name = safeFilename(`${file.title}-${file.id.slice(0, 8)}`, file.format, file.id)
    }
    usedNames.add(name)
    entries[name] = decodeAudioBase64(file.content_base64)
  }

  return zipSync(entries)
}
