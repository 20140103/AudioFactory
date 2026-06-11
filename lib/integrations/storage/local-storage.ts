/**
 * Local filesystem audio storage for development without R2
 */

import { mkdir, writeFile, readFile, unlink } from "node:fs/promises"
import path from "node:path"
import type { AudioStorage, AudioStorageUploadOptions } from "./types"

const ROOT = path.join(process.cwd(), ".data", "audio")

export class LocalAudioStorage implements AudioStorage {
  private resolve(filePath: string): string {
    return path.join(ROOT, filePath)
  }

  async upload(
    filePath: string,
    data: ArrayBuffer | Uint8Array,
    options: AudioStorageUploadOptions
  ): Promise<void> {
    const fullPath = this.resolve(filePath)
    await mkdir(path.dirname(fullPath), { recursive: true })
    const buffer = data instanceof ArrayBuffer ? Buffer.from(data) : Buffer.from(data)
    await writeFile(fullPath, buffer)
    void options
  }

  async remove(filePath: string): Promise<void> {
    try {
      await unlink(this.resolve(filePath))
    } catch {
      // ignore missing files
    }
  }

  async get(filePath: string): Promise<{ body: ReadableStream; contentType: string } | null> {
    try {
      const buffer = await readFile(this.resolve(filePath))
      return {
        body: new Blob([buffer]).stream(),
        contentType: "audio/mpeg",
      }
    } catch {
      return null
    }
  }
}
