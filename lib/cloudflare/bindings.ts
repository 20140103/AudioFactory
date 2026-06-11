/**
 * Cloudflare Workers binding helpers
 */

import { getCloudflareContext } from "@opennextjs/cloudflare"

export async function getCloudflareEnv(): Promise<CloudflareEnv | null> {
  try {
    const { env } = await getCloudflareContext({ async: true })
    return env
  } catch {
    return null
  }
}

export function isCloudflareRuntime(): boolean {
  return process.env.CF_PAGES === "1" || typeof (globalThis as { Cloudflare?: unknown }).Cloudflare !== "undefined"
}

export async function isR2StorageEnabled(): Promise<boolean> {
  if (process.env.STORAGE_PROVIDER === "local") {
    return false
  }
  if (process.env.STORAGE_PROVIDER === "r2") {
    return true
  }
  const env = await getCloudflareEnv()
  return Boolean(env?.AUDIO_FILES_BUCKET)
}

export async function isKvRateLimitEnabled(): Promise<boolean> {
  if (process.env.RATE_LIMIT_PROVIDER === "upstash") {
    return false
  }
  if (process.env.RATE_LIMIT_PROVIDER === "kv") {
    return true
  }
  const env = await getCloudflareEnv()
  return Boolean(env?.RATE_LIMIT_KV)
}

export async function isD1Enabled(): Promise<boolean> {
  const env = await getCloudflareEnv()
  return Boolean(env?.DB)
}

export async function getAudioBucket(): Promise<R2Bucket | null> {
  const env = await getCloudflareEnv()
  return env?.AUDIO_FILES_BUCKET ?? null
}

export async function getRateLimitKv(): Promise<KVNamespace | null> {
  const env = await getCloudflareEnv()
  return env?.RATE_LIMIT_KV ?? null
}

export async function getDatabase(): Promise<D1Database | null> {
  const env = await getCloudflareEnv()
  return env?.DB ?? null
}
