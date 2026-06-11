/**
 * Azure Cognitive Services TTS Provider
 * Implementation of ITTSProvider for Azure Text-to-Speech
 */

import type { ITTSProvider } from '../provider.interface'
import type {
  Voice,
  GenerationParams,
  GenerationResult,
  ProviderConfig,
  ValidationResult,
} from '../types'
import { TTSProviderError } from '../types'

export class AzureTTSProvider implements ITTSProvider {
  readonly name = 'azure'
  private config: Required<ProviderConfig>
  private accessToken: string | null = null
  private tokenExpiry: number = 0

  constructor(config: ProviderConfig) {
    this.config = {
      apiKey: config.apiKey || '',
      apiSecret: config.apiSecret || '',
      region: config.region || 'eastus',
      endpoint: config.endpoint || `https://${config.region || 'eastus'}.tts.speech.microsoft.com`,
      timeout: config.timeout || 30000,
      maxRetries: config.maxRetries || 3,
    }
  }

  isConfigured(): boolean {
    return !!(this.config.apiKey && this.config.region)
  }

  async validateParams(params: GenerationParams): Promise<ValidationResult> {
    const errors: string[] = []

    if (!params.text || params.text.trim().length === 0) {
      errors.push('Text is required and cannot be empty')
    }

    if (params.text.length > 5000) {
      errors.push('Text length cannot exceed 5000 characters')
    }

    if (!params.languageCode) {
      errors.push('Language code is required')
    }

    if (!params.voiceId) {
      errors.push('Voice ID is required')
    }

    if (params.speed !== undefined && (params.speed < 0.5 || params.speed > 2.0)) {
      errors.push('Speed must be between 0.5 and 2.0')
    }

    return {
      valid: errors.length === 0,
      errors,
    }
  }

  async getVoices(languageCode?: string): Promise<Voice[]> {
    try {
      await this.ensureAccessToken()

      const url = `${this.config.endpoint}/cognitiveservices/v1/voices/list`
      const response = await this.fetchWithRetry(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new TTSProviderError(
          `Failed to fetch voices: ${response.statusText}`,
          'VOICE_FETCH_ERROR',
          this.name
        )
      }

      const data = await response.json()
      let voices = data as any[]

      // Filter by language if specified
      if (languageCode) {
        voices = voices.filter((v: any) =>
          v.Locale === languageCode || v.Locale?.startsWith(languageCode.split('-')[0])
        )
      }

      // Transform to our Voice format
      return voices.map((v: any) => ({
        id: v.ShortName,
        name: v.DisplayName,
        language: v.Locale,
        languageCode: v.Locale,
        gender: v.Gender === 'Male' ? 'male' : v.Gender === 'Female' ? 'female' : 'neutral',
        description: v.Description,
      }))
    } catch (error) {
      if (error instanceof TTSProviderError) {
        throw error
      }
      throw new TTSProviderError(
        `Failed to get voices: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'VOICE_FETCH_ERROR',
        this.name,
        error instanceof Error ? error : undefined
      )
    }
  }

  async generate(params: GenerationParams): Promise<GenerationResult> {
    // Validate parameters first
    const validation = await this.validateParams(params)
    if (!validation.valid) {
      throw new TTSProviderError(
        `Invalid parameters: ${validation.errors.join(', ')}`,
        'VALIDATION_ERROR',
        this.name
      )
    }

    try {
      await this.ensureAccessToken()

      // Build SSML for Azure TTS
      const ssml = this.buildSSML(params)

      const url = `${this.config.endpoint}/cognitiveservices/v1`
      const response = await this.fetchWithRetry(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/ssml+xml',
          'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
        },
        body: ssml,
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new TTSProviderError(
          `Audio generation failed: ${response.statusText} - ${errorText}`,
          'GENERATION_ERROR',
          this.name
        )
      }

      const audioData = await response.arrayBuffer()

      return {
        audioData,
        format: 'mp3',
        duration: undefined, // Azure doesn't return duration in response
        sampleRate: 24000,
        bitrate: 48,
      }
    } catch (error) {
      if (error instanceof TTSProviderError) {
        throw error
      }
      throw new TTSProviderError(
        `Audio generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'GENERATION_ERROR',
        this.name,
        error instanceof Error ? error : undefined
      )
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.ensureAccessToken()
      // Try to fetch voices as a connection test
      await this.getVoices()
      return true
    } catch {
      return false
    }
  }

  /**
   * Ensure we have a valid access token
   */
  private async ensureAccessToken(): Promise<void> {
    const now = Date.now()

    // Check if token is still valid (refresh 5 minutes before expiry)
    if (this.accessToken && this.tokenExpiry > now + 5 * 60 * 1000) {
      return
    }

    // Get new token
    const tokenUrl = `https://${this.config.region}.api.cognitive.microsoft.com/sts/v1.0/issueToken`

    const response = await fetch(tokenUrl, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': this.config.apiKey,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })

    if (!response.ok) {
      throw new TTSProviderError(
        `Failed to get access token: ${response.statusText}`,
        'AUTH_ERROR',
        this.name
      )
    }

    this.accessToken = await response.text()
    // Azure tokens are valid for 10 minutes
    this.tokenExpiry = Date.now() + 10 * 60 * 1000
  }

  /**
   * Build SSML for Azure TTS
   */
  private buildSSML(params: GenerationParams): string {
    const speed = params.speed ?? 1.0
    const rateAttr =
      speed === 1
        ? ""
        : ` rate="${speed >= 1 ? "+" : ""}${((speed - 1) * 100).toFixed(2)}%"`
    const text = this.escapeXml(params.text)

    const prosody = `<prosody${rateAttr}>${text}</prosody>`
    const voiceContent =
      params.style && params.style !== "general"
        ? `<mstts:express-as style="${params.style}">${prosody}</mstts:express-as>`
        : prosody

    return `<?xml version="1.0" encoding="UTF-8"?>
<speak version="1.0" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="${params.languageCode}">
  <voice name="${params.voiceId}">
    ${voiceContent}
  </voice>
</speak>`
  }

  /**
   * Escape XML special characters
   */
  private escapeXml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;')
  }

  /**
   * Fetch with retry logic and timeout
   */
  private async fetchWithRetry(
    url: string,
    options: RequestInit,
    retryCount = 0
  ): Promise<Response> {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeout)

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      })
      clearTimeout(timeoutId)
      return response
    } catch (error) {
      clearTimeout(timeoutId)

      // Retry on network errors or 5xx errors
      if (retryCount < this.config.maxRetries) {
        const delay = Math.pow(2, retryCount) * 1000 // Exponential backoff
        await new Promise((resolve) => setTimeout(resolve, delay))

        return this.fetchWithRetry(url, options, retryCount + 1)
      }

      throw error
    }
  }
}
