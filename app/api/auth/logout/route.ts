/**
 * POST /api/auth/logout
 * User logout endpoint
 */

import { NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { withErrorHandling } from "@/lib/api/errors"

async function handler(request: NextRequest) {
  if (request.method !== "POST") {
    return errorResponse(ErrorCodes.INVALID_INPUT, "Method not allowed", undefined, 405)
  }

  const supabase = await createClient()

  // Sign out user
  const { error } = await supabase.auth.signOut()

  if (error) {
    return errorResponse(
      ErrorCodes.INTERNAL_SERVER_ERROR,
      "Logout failed",
      { message: error.message },
      500
    )
  }

  return successResponse(null, "Logout successful")
}

export const POST = withErrorHandling(handler)
