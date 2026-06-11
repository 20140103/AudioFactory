/**
 * POST /api/auth/reset-password
 */

import { NextRequest } from "next/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { validateRequest, resetPasswordSchema } from "@/lib/api/validation"
import { withErrorHandling } from "@/lib/api/errors"
import { consumePasswordResetToken, updateUserPassword } from "@/lib/db/users"

async function handler(request: NextRequest) {
  const body = await request.json()
  const { token, password } = validateRequest(resetPasswordSchema, body)

  const userId = await consumePasswordResetToken(token)
  if (!userId) {
    return errorResponse(
      ErrorCodes.INVALID_INPUT,
      "Invalid or expired reset token",
      undefined,
      400
    )
  }

  await updateUserPassword(userId, password)
  return successResponse(null, "Password updated successfully")
}

export const POST = withErrorHandling(handler)
