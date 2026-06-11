/**
 * POST /api/guest/download — record guest download (counts once per audio)
 */

import { NextRequest } from "next/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { validateRequest, guestDownloadSchema } from "@/lib/api/validation"
import { withErrorHandling } from "@/lib/api/errors"
import {
  getGuestClientKey,
  recordGuestDownload,
} from "@/lib/guest/usage"
import { getSessionUserFromRequest } from "@/lib/auth/server"

async function handler(request: NextRequest) {
  const user = await getSessionUserFromRequest(request)
  if (user) {
    return successResponse({ allowed: true, counted: false, used: 0, limit: 0 })
  }

  const body = await request.json()
  const { previewId, contentKey } = validateRequest(guestDownloadSchema, body)
  const downloadKey = previewId ?? contentKey!

  const clientKey = getGuestClientKey(request)
  const result = await recordGuestDownload(clientKey, downloadKey)

  if (!result.allowed) {
    return errorResponse(
      ErrorCodes.RATE_LIMIT_EXCEEDED,
      `已达到今日下载限制（${result.limit} 次）`,
      { used: result.used, limit: result.limit },
      429
    )
  }

  return successResponse({
    allowed: true,
    counted: result.counted,
    used: result.used,
    limit: result.limit,
    kvEnabled: result.kvEnabled,
  })
}

export const POST = withErrorHandling(handler)
