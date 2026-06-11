export type TtsProviderId = "edge" | "azure" | "mock"

export interface TtsSettings {
  activeProvider: TtsProviderId
  azure: {
    region: string
    /** Stored in D1; never sent to client in full */
    apiKey?: string
  }
  timeout: number
  maxRetries: number
}

/** Client-safe view (API key stripped) */
export interface TtsSettingsPublic {
  activeProvider: TtsProviderId
  azure: {
    region: string
  }
  timeout: number
  maxRetries: number
  azureApiKeyConfigured: boolean
  azureApiKeyPreview?: string
}

export const DEFAULT_TTS_SETTINGS: TtsSettings = {
  activeProvider: "edge",
  azure: {
    region: "eastasia",
  },
  timeout: 30000,
  maxRetries: 3,
}

export function resolveAzureApiKey(settings: TtsSettings): string | undefined {
  const stored = settings.azure.apiKey?.trim()
  if (stored) return stored
  return process.env.AZURE_TTS_KEY || process.env.AZURE_TTS_API_KEY || undefined
}

export function hasAzureApiKey(settings: TtsSettings): boolean {
  return !!resolveAzureApiKey(settings)
}

export function maskApiKey(key: string): string {
  if (key.length <= 4) return "****"
  return `****${key.slice(-4)}`
}

export function toPublicTtsSettings(settings: TtsSettings): TtsSettingsPublic {
  const apiKey = resolveAzureApiKey(settings)
  return {
    activeProvider: settings.activeProvider,
    azure: { region: settings.azure.region },
    timeout: settings.timeout,
    maxRetries: settings.maxRetries,
    azureApiKeyConfigured: !!apiKey,
    azureApiKeyPreview: apiKey ? maskApiKey(apiKey) : undefined,
  }
}

export function mergeTtsSettings(stored: Record<string, unknown> | null | undefined): TtsSettings {
  if (!stored || typeof stored !== "object") {
    return DEFAULT_TTS_SETTINGS
  }

  const azure = stored.azure as Partial<TtsSettings["azure"]> | undefined
  const active = stored.activeProvider

  return {
    activeProvider:
      active === "azure" || active === "mock" || active === "edge"
        ? active
        : DEFAULT_TTS_SETTINGS.activeProvider,
    azure: {
      region: azure?.region?.trim() || DEFAULT_TTS_SETTINGS.azure.region,
      apiKey:
        typeof azure?.apiKey === "string" && azure.apiKey.trim()
          ? azure.apiKey.trim()
          : undefined,
    },
    timeout:
      typeof stored.timeout === "number" && stored.timeout >= 5000
        ? stored.timeout
        : DEFAULT_TTS_SETTINGS.timeout,
    maxRetries:
      typeof stored.maxRetries === "number" && stored.maxRetries >= 0
        ? stored.maxRetries
        : DEFAULT_TTS_SETTINGS.maxRetries,
  }
}

export function mergeTtsSettingsUpdate(
  current: TtsSettings,
  partial: {
    activeProvider?: TtsProviderId
    azure?: {
      region?: string
      apiKey?: string
    }
    timeout?: number
    maxRetries?: number
  }
): TtsSettings {
  const nextApiKey = partial.azure?.apiKey?.trim()
  return {
    activeProvider: partial.activeProvider ?? current.activeProvider,
    azure: {
      region: partial.azure?.region?.trim() || current.azure.region,
      apiKey: nextApiKey ? nextApiKey : current.azure.apiKey,
    },
    timeout: partial.timeout ?? current.timeout,
    maxRetries: partial.maxRetries ?? current.maxRetries,
  }
}

export function ttsSettingsFromEnv(): TtsSettings {
  const envProvider = (process.env.TTS_PROVIDER || "edge").toLowerCase()
  let activeProvider: TtsProviderId = "edge"
  if (envProvider === "azure") activeProvider = "azure"
  else if (envProvider === "mock") activeProvider = "mock"

  return {
    activeProvider,
    azure: {
      region: process.env.AZURE_TTS_REGION || DEFAULT_TTS_SETTINGS.azure.region,
    },
    timeout: parseInt(process.env.TTS_TIMEOUT || String(DEFAULT_TTS_SETTINGS.timeout), 10),
    maxRetries: parseInt(process.env.TTS_MAX_RETRIES || String(DEFAULT_TTS_SETTINGS.maxRetries), 10),
  }
}
