/**
 * POST /api/auth/login
 * User login endpoint
 */

import { NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { validateRequest, loginSchema } from "@/lib/api/validation"
import { withErrorHandling } from "@/lib/api/errors"

async function handler(request: NextRequest) {
  if (request.method !== "POST") {
    return errorResponse(ErrorCodes.INVALID_INPUT, "Method not allowed", undefined, 405)
  }

  const body = await request.json()
  const { email, password, rememberMe } = validateRequest(loginSchema, body)

  const supabase = await createClient()

  // Sign in user
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    if (error.message.includes("Invalid login credentials")) {
      return errorResponse(
        ErrorCodes.INVALID_CREDENTIALS,
        "Invalid email or password",
        undefined,
        401
      )
    }
    return errorResponse(
      ErrorCodes.INTERNAL_SERVER_ERROR,
      "Login failed",
      { message: error.message },
      500
    )
  }

  // Note: Session persistence and "Remember me" are handled by Supabase
  // Cookie-based session management is configured in middleware

  return successResponse(
    {
      user: {
        id: data.user?.id,
        email: data.user?.email,
      },
      session: {
        expiresAt: data.session?.expires_at,
      },
    },
    "Login successful"
  )
}

export const POST = withErrorHandling(handler)
