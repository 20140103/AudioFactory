/**
 * Guest daily download quota (KV-backed)
 */

import type { NextRequest } from "next/server"
import { getRateLimitKv } from "@/lib/cloudflare/bindings"

export const GUEST_DAILY_DOWNLOAD_LIMIT = 5
const RECORD_TTL_SECONDS = 60 * 60 * 26

interface GuestDailyRecord {
  count: number
  downloadKeys: string[]
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10)
}

function recordKey(clientKey: string): string {
  return `guest:dl:${todayKey()}:${clientKey}`
}

export function getGuestClientKey(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for")
  const ip =
    request.headers.get("cf-connecting-ip") ||
    forwarded?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  return ip
}

export async function getGuestDownloadUsage(
  clientKey: string
): Promise<{ used: number; limit: number; kvEnabled: boolean }> {
  const kv = await getRateLimitKv()
  if (!kv) {
    return { used: 0, limit: GUEST_DAILY_DOWNLOAD_LIMIT, kvEnabled: false }
  }

  const record = await kv.get<GuestDailyRecord>(recordKey(clientKey), "json")
  return {
    used: record?.count ?? 0,
    limit: GUEST_DAILY_DOWNLOAD_LIMIT,
    kvEnabled: true,
  }
}

export async function recordGuestDownload(
  clientKey: string,
  downloadKey: string
): Promise<{
  allowed: boolean
  counted: boolean
  used: number
  limit: number
  kvEnabled: boolean
}> {
  const limit = GUEST_DAILY_DOWNLOAD_LIMIT
  const kv = await getRateLimitKv()

  if (!kv) {
    return { allowed: true, counted: false, used: 0, limit, kvEnabled: false }
  }

  const key = recordKey(clientKey)
  const record: GuestDailyRecord = (await kv.get(key, "json")) ?? {
    count: 0,
    downloadKeys: [],
  }

  if (record.downloadKeys.includes(downloadKey)) {
    return { allowed: true, counted: false, used: record.count, limit, kvEnabled: true }
  }

  if (record.count >= limit) {
    return { allowed: false, counted: false, used: record.count, limit, kvEnabled: true }
  }

  record.downloadKeys.push(downloadKey)
  record.count += 1
  await kv.put(key, JSON.stringify(record), { expirationTtl: RECORD_TTL_SECONDS })

  return { allowed: true, counted: true, used: record.count, limit, kvEnabled: true }
}
