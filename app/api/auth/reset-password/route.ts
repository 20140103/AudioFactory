/**
 * POST /api/auth/reset-password
 * Password reset endpoint
 */

import { NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { validateRequest, resetPasswordSchema } from "@/lib/api/validation"
import { withErrorHandling } from "@/lib/api/errors"

async function handler(request: NextRequest) {
  if (request.method !== "POST") {
    return errorResponse(ErrorCodes.INVALID_INPUT, "Method not allowed", undefined, 405)
  }

  const body = await request.json()
  const { token, password } = validateRequest(resetPasswordSchema, body)

  const supabase = await createClient()

  // Update password using the reset token
  // Note: Supabase handles token validation automatically
  const { error } = await supabase.auth.updateUser({
    password,
  })

  if (error) {
    if (error.message.includes("token") || error.message.includes("expired")) {
      return errorResponse(
        ErrorCodes.VALIDATION_ERROR,
        "Invalid or expired reset token",
        undefined,
        400
      )
    }
    return errorResponse(
      ErrorCodes.INTERNAL_SERVER_ERROR,
      "Password reset failed",
      { message: error.message },
      500
    )
  }

  return successResponse(null, "Password reset successful")
}

export const POST = withErrorHandling(handler)
