import type { SessionPayload } from "./types"

export const SESSION_COOKIE = "af_session"
const DEFAULT_TTL_SEC = 60 * 60 * 24 * 7 // 7 days
const REMEMBER_TTL_SEC = 60 * 60 * 24 * 30 // 30 days

function getSecret(): string {
  const secret = process.env.SESSION_SECRET
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SESSION_SECRET is required in production")
    }
    return "dev-only-session-secret-change-me"
  }
  return secret
}

function base64UrlEncode(data: Uint8Array | string): string {
  const bytes = typeof data === "string" ? new TextEncoder().encode(data) : data
  let binary = ""
  for (const b of bytes) binary += String.fromCharCode(b)
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function base64UrlDecode(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

async function sign(data: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(getSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  )
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data))
  return base64UrlEncode(new Uint8Array(sig))
}

async function verify(data: string, signature: string): Promise<boolean> {
  const expected = await sign(data)
  if (expected.length !== signature.length) return false
  let diff = 0
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i)
  }
  return diff === 0
}

export async function createSessionToken(
  userId: string,
  email: string,
  rememberMe = false
): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + (rememberMe ? REMEMBER_TTL_SEC : DEFAULT_TTL_SEC)
  const payload: SessionPayload = { sub: userId, email, exp }
  const body = base64UrlEncode(JSON.stringify(payload))
  const sig = await sign(body)
  return `${body}.${sig}`
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  const [body, sig] = token.split(".")
  if (!body || !sig) return null
  if (!(await verify(body, sig))) return null
  try {
    const json = new TextDecoder().decode(base64UrlDecode(body))
    const payload = JSON.parse(json) as SessionPayload
    if (!payload.sub || !payload.email || !payload.exp) return null
    if (payload.exp < Math.floor(Date.now() / 1000)) return null
    return payload
  } catch {
    return null
  }
}

export function sessionCookieOptions(rememberMe = false) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: rememberMe ? REMEMBER_TTL_SEC : DEFAULT_TTL_SEC,
  }
}
