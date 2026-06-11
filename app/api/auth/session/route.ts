/**
 * GET /api/auth/session
 */

import { NextRequest } from "next/server"
import { successResponse } from "@/lib/api/response"
import { withErrorHandling } from "@/lib/api/errors"
import { getSessionUserFromRequest } from "@/lib/auth/server"
import { isTestMode, getMockUser } from "@/lib/api/test-mode"

async function handler(request: NextRequest) {
  if (isTestMode()) {
    return successResponse({ user: getMockUser() })
  }

  const user = await getSessionUserFromRequest(request)
  return successResponse({ user })
}

export const GET = withErrorHandling(handler)
