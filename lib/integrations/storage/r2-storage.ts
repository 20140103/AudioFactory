/**
 * R2 audio storage via Cloudflare Workers binding
 */

import type { AudioStorage, AudioStorageUploadOptions } from "./types"

export class R2AudioStorage implements AudioStorage {
  constructor(private bucket: R2Bucket) {}

  async upload(
    path: string,
    data: ArrayBuffer | Uint8Array,
    options: AudioStorageUploadOptions
  ): Promise<void> {
    await this.bucket.put(path, data, {
      httpMetadata: { contentType: options.contentType },
    })
  }

  async remove(path: string): Promise<void> {
    await this.bucket.delete(path)
  }

  async get(path: string): Promise<{ body: ReadableStream; contentType: string } | null> {
    const object = await this.bucket.get(path)
    if (!object?.body) {
      return null
    }
    return {
      body: object.body,
      contentType: object.httpMetadata?.contentType ?? "audio/mpeg",
    }
  }
}
