import { getDb } from "./client"
import {
  DEFAULT_TTS_SETTINGS,
  mergeTtsSettings,
  ttsSettingsFromEnv,
  type TtsSettings,
} from "@/lib/types/tts-settings"

const TTS_SETTINGS_KEY = "tts"

export async function getTtsSettings(): Promise<TtsSettings> {
  try {
    const db = await getDb()
    const row = await db
      .prepare("SELECT value FROM app_settings WHERE key = ?")
      .bind(TTS_SETTINGS_KEY)
      .first<{ value: string }>()

    if (!row?.value) {
      return ttsSettingsFromEnv()
    }

    return mergeTtsSettings(JSON.parse(row.value) as Record<string, unknown>)
  } catch {
    return ttsSettingsFromEnv()
  }
}

export async function saveTtsSettings(settings: TtsSettings): Promise<TtsSettings> {
  const db = await getDb()
  const merged = mergeTtsSettings(settings as unknown as Record<string, unknown>)

  await db
    .prepare(
      `INSERT INTO app_settings (key, value, updated_at)
       VALUES (?, ?, datetime('now'))
       ON CONFLICT(key) DO UPDATE SET
         value = excluded.value,
         updated_at = datetime('now')`
    )
    .bind(TTS_SETTINGS_KEY, JSON.stringify(merged))
    .run()

  return merged
}

export async function ensureDefaultTtsSettings(): Promise<TtsSettings> {
  const current = await getTtsSettings()
  if (current === DEFAULT_TTS_SETTINGS) {
    const row = await (await getDb())
      .prepare("SELECT 1 FROM app_settings WHERE key = ?")
      .bind(TTS_SETTINGS_KEY)
      .first()
    if (!row) {
      return saveTtsSettings(ttsSettingsFromEnv())
    }
  }
  return current
}
