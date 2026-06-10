/**
 * TTS Provider Factory
 * Creates and manages TTS provider instances
 */

import type { ITTSProvider } from './provider.interface'
import type { ProviderConfig } from './types'
import { AzureTTSProvider } from './providers/azure'
import { MockTTSProvider } from './providers/mock'

export type ProviderName = 'azure' | 'mock'

/**
 * TTS Provider Factory
 * Creates provider instances based on configuration
 */
export class TTSProviderFactory {
  /**
   * Create a TTS provider instance
   * @param providerName Name of the provider ('azure', 'mock')
   * @param config Provider configuration
   * @returns TTS provider instance
   */
  static create(providerName: ProviderName, config: ProviderConfig): ITTSProvider {
    switch (providerName) {
      case 'azure':
        return new AzureTTSProvider(config)
      case 'mock':
        return new MockTTSProvider(config)
      default:
        throw new Error(`Unknown TTS provider: ${providerName}`)
    }
  }

  /**
   * Get the configured provider from environment variables
   * @returns Provider instance or null if not configured
   */
  static fromEnvironment(): ITTSProvider | null {
    const providerName = (process.env.TTS_PROVIDER || 'mock').toLowerCase() as ProviderName

    const config: ProviderConfig = {
      apiKey: process.env.AZURE_TTS_API_KEY,
      apiSecret: process.env.AZURE_TTS_API_SECRET,
      region: process.env.AZURE_TTS_REGION || 'eastus',
      endpoint: process.env.AZURE_TTS_ENDPOINT,
      timeout: parseInt(process.env.TTS_TIMEOUT || '30000', 10),
      maxRetries: parseInt(process.env.TTS_MAX_RETRIES || '3', 10),
    }

    // If using mock provider, return it immediately
    if (providerName === 'mock') {
      return this.create('mock', config)
    }

    // For Azure, check if configured
    if (providerName === 'azure') {
      if (!config.apiKey) {
        console.warn('Azure TTS API key not configured, falling back to mock provider')
        return this.create('mock', config)
      }
      return this.create('azure', config)
    }

    // Unknown provider, fall back to mock
    console.warn(`Unknown TTS provider: ${providerName}, falling back to mock provider`)
    return this.create('mock', config)
  }

  /**
   * Get available provider names
   */
  static getAvailableProviders(): ProviderName[] {
    return ['azure', 'mock']
  }
}

/**
 * Get the default TTS provider instance
 * This is a singleton that uses environment configuration
 */
let defaultProvider: ITTSProvider | null = null

export function getDefaultTTSProvider(): ITTSProvider {
  if (!defaultProvider) {
    defaultProvider = TTSProviderFactory.fromEnvironment()
    if (!defaultProvider) {
      // Fallback to mock if nothing is configured
      defaultProvider = TTSProviderFactory.create('mock', {})
    }
  }
  return defaultProvider
}

/**
 * Reset the default provider (useful for testing)
 */
export function resetDefaultTTSProvider(): void {
  defaultProvider = null
}
