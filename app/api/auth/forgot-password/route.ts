/**
 * POST /api/auth/forgot-password
 * Password reset request endpoint
 */

import { NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { validateRequest, forgotPasswordSchema } from "@/lib/api/validation"
import { withErrorHandling } from "@/lib/api/errors"

async function handler(request: NextRequest) {
  if (request.method !== "POST") {
    return errorResponse(ErrorCodes.INVALID_INPUT, "Method not allowed", undefined, 405)
  }

  const body = await request.json()
  const { email } = validateRequest(forgotPasswordSchema, body)

  const supabase = await createClient()

  // Send password reset email
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${request.headers.get("origin") || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/reset-password`,
  })

  if (error) {
    return errorResponse(
      ErrorCodes.INTERNAL_SERVER_ERROR,
      "Failed to send password reset email",
      { message: error.message },
      500
    )
  }

  // Always return success to prevent email enumeration
  return successResponse(null, "If an account exists, a password reset email has been sent")
}

export const POST = withErrorHandling(handler)
