/**
 * Rate limiting — Cloudflare KV (primary) or Upstash Redis (optional fallback)
 */

import { getRateLimitKv, isKvRateLimitEnabled } from "@/lib/cloudflare/bindings"

export interface RateLimitResult {
  success: boolean
}

export interface RateLimiter {
  limit(key: string): Promise<RateLimitResult>
}

/** Fixed-window counter stored in KV */
export class KvRateLimiter implements RateLimiter {
  constructor(
    private kv: KVNamespace,
    private maxRequests: number,
    private windowSeconds: number
  ) {}

  async limit(key: string): Promise<RateLimitResult> {
    const now = Math.floor(Date.now() / 1000)
    const windowKey = `rl:${key}:${Math.floor(now / this.windowSeconds)}`
    const current = parseInt((await this.kv.get(windowKey)) ?? "0", 10)

    if (current >= this.maxRequests) {
      return { success: false }
    }

    await this.kv.put(windowKey, String(current + 1), {
      expirationTtl: this.windowSeconds + 1,
    })
    return { success: true }
  }
}

let anonymousLimiter: RateLimiter | null | undefined
let authenticatedLimiter: RateLimiter | null | undefined

export async function getAnonymousRateLimiter(): Promise<RateLimiter | null> {
  if (anonymousLimiter !== undefined) {
    return anonymousLimiter
  }

  if (await isKvRateLimitEnabled()) {
    const kv = await getRateLimitKv()
    if (kv) {
      anonymousLimiter = new KvRateLimiter(kv, 10, 60)
      return anonymousLimiter
    }
  }

  anonymousLimiter = createUpstashLimiter(10, 60)
  return anonymousLimiter
}

export async function getAuthenticatedRateLimiter(): Promise<RateLimiter | null> {
  if (authenticatedLimiter !== undefined) {
    return authenticatedLimiter
  }

  if (await isKvRateLimitEnabled()) {
    const kv = await getRateLimitKv()
    if (kv) {
      authenticatedLimiter = new KvRateLimiter(kv, 60, 60)
      return authenticatedLimiter
    }
  }

  authenticatedLimiter = createUpstashLimiter(60, 60)
  return authenticatedLimiter
}

function createUpstashLimiter(requests: number, windowSeconds: number): RateLimiter | null {
  try {
    if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
      return null
    }
    const { Ratelimit } = require("@upstash/ratelimit")
    const { Redis } = require("@upstash/redis")
    const limiter = new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(requests, `${windowSeconds} s`),
      analytics: true,
    })
    return {
      limit: async (key: string) => {
        const { success } = await limiter.limit(key)
        return { success }
      },
    }
  } catch {
    return null
  }
}
