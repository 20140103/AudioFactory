import { NextResponse } from "next/server"
import {
  createSessionToken,
  sessionCookieOptions,
  SESSION_COOKIE,
} from "./session"

export async function setSessionCookie(
  response: NextResponse,
  userId: string,
  email: string,
  rememberMe = false
): Promise<NextResponse> {
  const token = await createSessionToken(userId, email, rememberMe)
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(rememberMe))
  return response
}

export function clearSessionCookie(response: NextResponse): NextResponse {
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  })
  return response
}
