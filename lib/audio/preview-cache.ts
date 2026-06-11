import { getRateLimitKv } from "@/lib/cloudflare/bindings"

const PREVIEW_PREFIX = "tts-preview:"
const PREVIEW_TTL_SECONDS = 900

export interface PreviewSession {
  userId: string | null
  text: string
  languageCode: string
  voiceId: string
  style?: string | null
  speed: number
  audioBase64: string
  format: string
  duration: number | null
  fileSize: number
}

export async function storePreviewSession(session: PreviewSession): Promise<string | null> {
  const kv = await getRateLimitKv()
  if (!kv) return null

  const id = crypto.randomUUID()
  await kv.put(`${PREVIEW_PREFIX}${id}`, JSON.stringify(session), {
    expirationTtl: PREVIEW_TTL_SECONDS,
  })
  return id
}

export async function getPreviewSession(
  id: string,
  userId: string | null
): Promise<PreviewSession | null> {
  const kv = await getRateLimitKv()
  if (!kv) return null

  const raw = await kv.get(`${PREVIEW_PREFIX}${id}`)
  if (!raw) return null

  try {
    const session = JSON.parse(raw) as PreviewSession
    if (session.userId !== userId) return null
    return session
  } catch {
    return null
  }
}

export async function deletePreviewSession(id: string): Promise<void> {
  const kv = await getRateLimitKv()
  if (!kv) return
  await kv.delete(`${PREVIEW_PREFIX}${id}`)
}

export async function consumePreviewSession(
  id: string,
  userId: string | null
): Promise<PreviewSession | null> {
  const session = await getPreviewSession(id, userId)
  if (!session) return null
  await deletePreviewSession(id)
  return session
}
