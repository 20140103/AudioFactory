/**
 * GET /api/guest/usage — guest daily download quota
 */

import { NextRequest } from "next/server"
import { successResponse } from "@/lib/api/response"
import { withErrorHandling } from "@/lib/api/errors"
import { getGuestClientKey, getGuestDownloadUsage } from "@/lib/guest/usage"
import { getSessionUserFromRequest } from "@/lib/auth/server"

async function handler(request: NextRequest) {
  const user = await getSessionUserFromRequest(request)
  if (user) {
    return successResponse({ used: 0, limit: 0, isGuest: false })
  }

  const clientKey = getGuestClientKey(request)
  const usage = await getGuestDownloadUsage(clientKey)

  return successResponse({
    used: usage.used,
    limit: usage.limit,
    isGuest: true,
    kvEnabled: usage.kvEnabled,
  })
}

export const GET = withErrorHandling(handler)
