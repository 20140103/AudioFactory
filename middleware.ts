import { NextResponse, type NextRequest } from "next/server"
import { getSessionUserFromRequest } from "@/lib/auth/server"
import { isTestMode } from "@/lib/api/test-mode"

/** Routes accessible without authentication */
function isPublicPath(pathname: string): boolean {
  const publicPatterns = [
    /^\/$/,
    /^\/features(\/|$)/,
    /^\/generate(\/|$)/,
    /^\/login(\/|$)/,
    /^\/register(\/|$)/,
    /^\/forgot-password(\/|$)/,
    /^\/reset-password(\/|$)/,
    /^\/components(\/|$)/,
    /^\/api\/auth\//,
    /^\/api\/audio\/generate(\/|$)/,
    /^\/api\/audio\/[^/]+\/download(\/|$)/,
    /^\/api\/guest\//,
  ]
  return publicPatterns.some((pattern) => pattern.test(pathname))
}

export async function middleware(request: NextRequest) {
  if (isTestMode()) {
    return NextResponse.next()
  }

  const pathname = request.nextUrl.pathname
  const user = await getSessionUserFromRequest(request)

  if (!user && !isPublicPath(pathname)) {
    const url = request.nextUrl.clone()
    url.pathname = "/login"
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
