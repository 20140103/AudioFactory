/**
 * POST /api/audio/batch
 */

import { NextRequest } from "next/server"
import { errorResponse, ErrorCodes } from "@/lib/api/response"
import { withErrorHandling } from "@/lib/api/errors"
import { resolveApiUser } from "@/lib/api/auth"

async function handler(request: NextRequest) {
  const { user, error } = await resolveApiUser(request)
  if (error || !user) return error!

  return errorResponse(
    ErrorCodes.INVALID_INPUT,
    "Batch generation is not yet implemented",
    undefined,
    501
  )
}

export const POST = withErrorHandling(handler)
