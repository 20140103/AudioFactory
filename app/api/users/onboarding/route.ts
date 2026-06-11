/**
 * POST /api/users/onboarding
 */

import { NextRequest } from "next/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { withErrorHandling } from "@/lib/api/errors"
import { resolveApiUser } from "@/lib/api/auth"
import { updateUserProfile } from "@/lib/db/users"
import { isTestMode } from "@/lib/api/test-mode"

async function handler(request: NextRequest) {
  if (isTestMode()) {
    return successResponse({ onboarding_completed: true }, "Onboarding completed (test mode)")
  }

  const { user, error } = await resolveApiUser(request)
  if (error || !user) return error!

  const profile = await updateUserProfile(user.id, { onboarding_completed: true })
  if (!profile) {
    return errorResponse(ErrorCodes.NOT_FOUND, "User profile not found", undefined, 404)
  }

  return successResponse(profile, "Onboarding completed")
}

export const POST = withErrorHandling(handler)
