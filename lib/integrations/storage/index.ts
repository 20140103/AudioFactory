/**
 * Storage factory — R2 on Cloudflare Workers, local filesystem in dev
 */

import { getAudioBucket, isR2StorageEnabled } from "@/lib/cloudflare/bindings"
import { R2AudioStorage } from "./r2-storage"
import { LocalAudioStorage } from "./local-storage"
import type { AudioStorage } from "./types"

let localStorage: LocalAudioStorage | null = null

export async function getAudioStorage(): Promise<AudioStorage> {
  if (await isR2StorageEnabled()) {
    const bucket = await getAudioBucket()
    if (bucket) {
      return new R2AudioStorage(bucket)
    }
  }

  if (!localStorage) {
    localStorage = new LocalAudioStorage()
  }
  return localStorage
}
