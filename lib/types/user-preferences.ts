/**
 * User profile preferences stored in user_profiles.preferences (JSON)
 */

export interface NotificationPreferences {
  email: boolean
  inApp: boolean
  quotaAlerts: boolean
  generationComplete: boolean
}

export interface DefaultGenerationPreferences {
  languageCode: string
  voiceId: string
  speed: number
}

export interface UserPreferences {
  locale: "zh-CN" | "en-US"
  defaultGeneration: DefaultGenerationPreferences
  notifications: NotificationPreferences
}

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  locale: "zh-CN",
  defaultGeneration: {
    languageCode: "zh-CN",
    voiceId: "zh-CN-XiaoxiaoNeural",
    speed: 1.0,
  },
  notifications: {
    email: true,
    inApp: true,
    quotaAlerts: true,
    generationComplete: false,
  },
}

export function mergeUserPreferences(
  stored: Record<string, unknown> | null | undefined
): UserPreferences {
  if (!stored || typeof stored !== "object") {
    return DEFAULT_USER_PREFERENCES
  }

  const dg = stored.defaultGeneration as Partial<DefaultGenerationPreferences> | undefined
  const notif = stored.notifications as Partial<NotificationPreferences> | undefined

  return {
    locale: stored.locale === "en-US" ? "en-US" : "zh-CN",
    defaultGeneration: {
      languageCode: dg?.languageCode ?? DEFAULT_USER_PREFERENCES.defaultGeneration.languageCode,
      voiceId: dg?.voiceId ?? DEFAULT_USER_PREFERENCES.defaultGeneration.voiceId,
      speed: typeof dg?.speed === "number" ? dg.speed : DEFAULT_USER_PREFERENCES.defaultGeneration.speed,
    },
    notifications: {
      email: notif?.email ?? DEFAULT_USER_PREFERENCES.notifications.email,
      inApp: notif?.inApp ?? DEFAULT_USER_PREFERENCES.notifications.inApp,
      quotaAlerts: notif?.quotaAlerts ?? DEFAULT_USER_PREFERENCES.notifications.quotaAlerts,
      generationComplete:
        notif?.generationComplete ?? DEFAULT_USER_PREFERENCES.notifications.generationComplete,
    },
  }
}
