/**
 * TTS Provider Factory
 * Creates and manages TTS provider instances
 */

import type { ITTSProvider } from './provider.interface'
import type { ProviderConfig } from './types'
import { TTSProviderError } from './types'
import { AzureTTSProvider } from './providers/azure'
import { EdgeTTSProvider } from './providers/edge'
import { MockTTSProvider } from './providers/mock'
import { getTtsSettings } from '@/lib/db/app-settings'
import {
  hasAzureApiKey,
  resolveAzureApiKey,
  type TtsProviderId,
  type TtsSettings,
} from '@/lib/types/tts-settings'

export type ProviderName = TtsProviderId

function buildProviderConfig(settings: TtsSettings): Required<
  Pick<ProviderConfig, 'timeout' | 'maxRetries'>
> &
  ProviderConfig {
  return {
    apiKey: resolveAzureApiKey(settings),
    apiSecret: process.env.AZURE_TTS_API_SECRET,
    region: settings.azure.region || process.env.AZURE_TTS_REGION || 'eastasia',
    endpoint: process.env.AZURE_TTS_ENDPOINT,
    timeout: settings.timeout,
    maxRetries: settings.maxRetries,
  }
}

export function isAzureApiKeyConfigured(settings?: TtsSettings): boolean {
  if (settings) return hasAzureApiKey(settings)
  return !!(process.env.AZURE_TTS_KEY || process.env.AZURE_TTS_API_KEY)
}

/**
 * TTS Provider Factory
 */
export class TTSProviderFactory {
  static create(providerName: ProviderName, config: ProviderConfig): ITTSProvider {
    switch (providerName) {
      case 'azure':
        return new AzureTTSProvider(config)
      case 'edge':
        return new EdgeTTSProvider(config)
      case 'mock':
        return new MockTTSProvider(config)
      default:
        throw new Error(`Unknown TTS provider: ${providerName}`)
    }
  }

  static fromSettings(settings: TtsSettings): ITTSProvider {
    const config = buildProviderConfig(settings)
    const providerName = settings.activeProvider

    if (providerName === 'azure') {
      if (!config.apiKey) {
        throw new TTSProviderError(
          'Azure TTS API Key 未配置，请在设置页填写 API Key，或改用 Edge TTS',
          'NOT_CONFIGURED',
          'azure'
        )
      }
      return this.create('azure', config)
    }

    if (providerName === 'mock') {
      return this.create('mock', config)
    }

    return new EdgeTTSProvider(config)
  }

  /** @deprecated Use resolveTTSProvider() for D1-backed settings */
  static fromEnvironment(): ITTSProvider | null {
    const providerName = (process.env.TTS_PROVIDER || 'mock').toLowerCase() as ProviderName
    const config = buildProviderConfig({
      activeProvider: providerName === 'azure' ? 'azure' : providerName === 'mock' ? 'mock' : 'edge',
      azure: { region: process.env.AZURE_TTS_REGION || 'eastasia' },
      timeout: parseInt(process.env.TTS_TIMEOUT || '30000', 10),
      maxRetries: parseInt(process.env.TTS_MAX_RETRIES || '3', 10),
    })

    if (providerName === 'mock') {
      return this.create('mock', config)
    }

    if (providerName === 'azure') {
      if (config.apiKey) {
        return this.create('azure', config)
      }
      return new EdgeTTSProvider(config)
    }

    return this.create('mock', config)
  }

  static getAvailableProviders(): ProviderName[] {
    return ['edge', 'azure', 'mock']
  }
}

let cachedProvider: ITTSProvider | null = null
let cachedSettingsKey: string | null = null

function settingsCacheKey(settings: TtsSettings): string {
  const apiKey = resolveAzureApiKey(settings)
  return JSON.stringify({
    activeProvider: settings.activeProvider,
    region: settings.azure.region,
    timeout: settings.timeout,
    maxRetries: settings.maxRetries,
    apiKey: apiKey ? `set:${apiKey.slice(-4)}` : 'unset',
  })
}

export async function resolveTTSProvider(): Promise<ITTSProvider> {
  const settings = await getTtsSettings()
  const key = settingsCacheKey(settings)

  if (cachedProvider && cachedSettingsKey === key) {
    return cachedProvider
  }

  cachedProvider = TTSProviderFactory.fromSettings(settings)
  cachedSettingsKey = key
  return cachedProvider
}

/** @deprecated Use resolveTTSProvider() */
export function getDefaultTTSProvider(): ITTSProvider {
  if (!cachedProvider) {
    cachedProvider = TTSProviderFactory.fromEnvironment()
    if (!cachedProvider) {
      cachedProvider = TTSProviderFactory.create('mock', {})
    }
  }
  return cachedProvider
}

export function resetDefaultTTSProvider(): void {
  cachedProvider = null
  cachedSettingsKey = null
}

export async function testTTSProvider(providerId: TtsProviderId, settings: TtsSettings): Promise<boolean> {
  const testSettings: TtsSettings = { ...settings, activeProvider: providerId }
  const provider = TTSProviderFactory.fromSettings(testSettings)
  return provider.testConnection()
}
