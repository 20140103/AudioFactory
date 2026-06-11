/**
 * POST /api/auth/logout
 */

import { successResponse } from "@/lib/api/response"
import { withErrorHandling } from "@/lib/api/errors"
import { clearSessionCookie } from "@/lib/auth/cookies"

async function handler() {
  const response = successResponse(null, "Logged out successfully")
  return clearSessionCookie(response)
}

export const POST = withErrorHandling(handler)
