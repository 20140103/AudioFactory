/**
 * POST /api/users/onboarding
 * Mark onboarding as complete
 */

import { NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { withErrorHandling } from "@/lib/api/errors"
import { z } from "zod"

const onboardingSchema = z.object({
  completed: z.boolean(),
})

async function handler(request: NextRequest) {
  if (request.method !== "POST") {
    return errorResponse(ErrorCodes.INVALID_INPUT, "Method not allowed", undefined, 405)
  }

  const supabase = await createClient()

  // Check authentication
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return errorResponse(ErrorCodes.UNAUTHORIZED, "Unauthorized", undefined, 401)
  }

  const body = await request.json()
  const { completed } = onboardingSchema.parse(body)

  // Update user profile
  const { error } = await supabase
    .from("user_profiles")
    .update({ onboarding_completed: completed })
    .eq("user_id", user.id)

  if (error) {
    return errorResponse(
      ErrorCodes.DATABASE_ERROR,
      "Failed to update onboarding status",
      { message: error.message },
      500
    )
  }

  return successResponse(
    { onboarding_completed: completed },
    "Onboarding status updated"
  )
}

export const POST = withErrorHandling(handler)
