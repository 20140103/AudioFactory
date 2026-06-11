import { cookies } from "next/headers"
import type { NextRequest } from "next/server"
import { SESSION_COOKIE, verifySessionToken } from "./session"
import type { AuthUser } from "./types"

export async function getSessionUserFromRequest(
  request?: NextRequest
): Promise<AuthUser | null> {
  const token = request
    ? request.cookies.get(SESSION_COOKIE)?.value
    : (await cookies()).get(SESSION_COOKIE)?.value

  if (!token) return null

  const payload = await verifySessionToken(token)
  if (!payload) return null

  return {
    id: payload.sub,
    email: payload.email,
    createdAt: new Date().toISOString(),
  }
}

export async function requireAuthUser(request?: NextRequest): Promise<AuthUser> {
  const user = await getSessionUserFromRequest(request)
  if (!user) {
    throw new Error("UNAUTHORIZED")
  }
  return user
}
