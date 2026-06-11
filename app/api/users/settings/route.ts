/**
 * GET /api/users/settings — fetch profile & preferences
 * PUT /api/users/settings — update preferences
 */

import { NextRequest } from "next/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { validateRequest, updateUserSettingsSchema } from "@/lib/api/validation"
import { withErrorHandling } from "@/lib/api/errors"
import { resolveApiUser } from "@/lib/api/auth"
import { findUserById, getUserProfile, updateUserProfile } from "@/lib/db/users"
import { isTestMode } from "@/lib/api/test-mode"
import {
  DEFAULT_USER_PREFERENCES,
  mergeUserPreferences,
  type UserPreferences,
} from "@/lib/types/user-preferences"

function mockSettingsResponse() {
  return successResponse({
    email: "test@example.com",
    createdAt: new Date().toISOString(),
    profile: {
      quota_limit: 100000,
      quota_used: 2400,
      onboarding_completed: true,
      preferences: DEFAULT_USER_PREFERENCES,
    },
  })
}

async function getHandler(request: NextRequest) {
  if (isTestMode()) {
    return mockSettingsResponse()
  }

  const { user, error } = await resolveApiUser(request)
  if (error || !user) return error!

  const dbUser = await findUserById(user.id)
  const profile = await getUserProfile(user.id)
  if (!profile) {
    return errorResponse(ErrorCodes.NOT_FOUND, "User profile not found", undefined, 404)
  }

  return successResponse({
    email: dbUser?.email ?? user.email,
    createdAt: dbUser?.created_at ?? user.createdAt,
    profile: {
      quota_limit: profile.quota_limit,
      quota_used: profile.quota_used,
      onboarding_completed: profile.onboarding_completed,
      preferences: mergeUserPreferences(profile.preferences as Record<string, unknown>),
    },
  })
}

async function putHandler(request: NextRequest) {
  if (isTestMode()) {
    const body = await request.json()
    const { preferences } = validateRequest(updateUserSettingsSchema, body)
    const merged = mergeUserPreferences(preferences as Record<string, unknown>)
    return successResponse(
      {
        email: "test@example.com",
        createdAt: new Date().toISOString(),
        profile: {
          quota_limit: 100000,
          quota_used: 2400,
          onboarding_completed: true,
          preferences: merged,
        },
      },
      "设置已保存"
    )
  }

  const { user, error } = await resolveApiUser(request)
  if (error || !user) return error!

  const body = await request.json()
  const { preferences: partial } = validateRequest(updateUserSettingsSchema, body)

  const existing = await getUserProfile(user.id)
  if (!existing) {
    return errorResponse(ErrorCodes.NOT_FOUND, "User profile not found", undefined, 404)
  }

  const current = mergeUserPreferences(existing.preferences as Record<string, unknown>)
  const next: UserPreferences = {
    locale: partial.locale ?? current.locale,
    defaultGeneration: {
      languageCode:
        partial.defaultGeneration?.languageCode ?? current.defaultGeneration.languageCode,
      voiceId: partial.defaultGeneration?.voiceId ?? current.defaultGeneration.voiceId,
      speed: partial.defaultGeneration?.speed ?? current.defaultGeneration.speed,
    },
    notifications: {
      email: partial.notifications?.email ?? current.notifications.email,
      inApp: partial.notifications?.inApp ?? current.notifications.inApp,
      quotaAlerts: partial.notifications?.quotaAlerts ?? current.notifications.quotaAlerts,
      generationComplete:
        partial.notifications?.generationComplete ?? current.notifications.generationComplete,
    },
  }

  const profile = await updateUserProfile(user.id, {
    preferences: next as unknown as Record<string, unknown>,
  })

  if (!profile) {
    return errorResponse(ErrorCodes.INTERNAL_SERVER_ERROR, "Failed to update settings", undefined, 500)
  }

  const dbUser = await findUserById(user.id)

  return successResponse(
    {
      email: dbUser?.email ?? user.email,
      createdAt: dbUser?.created_at ?? user.createdAt,
      profile: {
        quota_limit: profile.quota_limit,
        quota_used: profile.quota_used,
        onboarding_completed: profile.onboarding_completed,
        preferences: mergeUserPreferences(profile.preferences as Record<string, unknown>),
      },
    },
    "设置已保存"
  )
}

async function handler(request: NextRequest) {
  if (request.method === "GET") return getHandler(request)
  if (request.method === "PUT") return putHandler(request)
  return errorResponse(ErrorCodes.INVALID_INPUT, "Method not allowed", undefined, 405)
}

export const GET = withErrorHandling(handler)
export const PUT = withErrorHandling(handler)
