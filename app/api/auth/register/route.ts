/**
 * POST /api/auth/register
 * User registration endpoint
 */

import { NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { validateRequest, registerSchema } from "@/lib/api/validation"
import { withErrorHandling } from "@/lib/api/errors"

async function handler(request: NextRequest) {
  if (request.method !== "POST") {
    return errorResponse(ErrorCodes.INVALID_INPUT, "Method not allowed", undefined, 405)
  }

  const body = await request.json()
  const { email, password } = validateRequest(registerSchema, body)

  const supabase = await createClient()

  // Register user
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  })

  if (error) {
    // Handle specific Supabase errors
    if (error.message.includes("already registered")) {
      return errorResponse(
        ErrorCodes.VALIDATION_ERROR,
        "Email already registered",
        { field: "email" },
        400
      )
    }
    if (error.message.includes("Password")) {
      return errorResponse(
        ErrorCodes.VALIDATION_ERROR,
        "Password does not meet requirements",
        { field: "password" },
        400
      )
    }
    return errorResponse(
      ErrorCodes.INTERNAL_SERVER_ERROR,
      "Registration failed",
      { message: error.message },
      500
    )
  }

  // User profile will be created automatically via database trigger
  // No need to manually create it here

  return successResponse(
    {
      user: {
        id: data.user?.id,
        email: data.user?.email,
      },
    },
    "Registration successful",
    201
  )
}

export const POST = withErrorHandling(handler)
