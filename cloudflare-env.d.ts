/// <reference types="@cloudflare/workers-types" />

/** Cloudflare Workers bindings */
interface CloudflareEnv {
  ASSETS?: Fetcher
  DB: D1Database
  NEXT_INC_CACHE_KV?: KVNamespace
  AUDIO_FILES_BUCKET?: R2Bucket
  RATE_LIMIT_KV?: KVNamespace
  STORAGE_PROVIDER?: string
  RATE_LIMIT_PROVIDER?: string
}
