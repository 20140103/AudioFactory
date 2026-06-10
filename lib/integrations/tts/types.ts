/**
 * TTS Provider Types
 * Common types and interfaces for TTS provider abstraction layer
 */

/**
 * Voice information from TTS provider
 */
export interface Voice {
  id: string
  name: string
  language: string
  languageCode: string
  gender?: 'male' | 'female' | 'neutral'
  description?: string
}

/**
 * Audio generation parameters
 */
export interface GenerationParams {
  text: string
  languageCode: string
  voiceId: string
  style?: string
  speed?: number // 0.5 to 2.0 (1.0 = normal speed)
}

/**
 * Generated audio result
 */
export interface GenerationResult {
  audioData: Buffer | ArrayBuffer
  format: string // 'mp3', 'wav', 'ogg', etc.
  duration?: number // Duration in seconds
  sampleRate?: number
  bitrate?: number
}

/**
 * TTS Provider configuration
 */
export interface ProviderConfig {
  apiKey?: string
  apiSecret?: string
  region?: string
  endpoint?: string
  timeout?: number // Timeout in milliseconds (default: 30000)
  maxRetries?: number // Maximum retry attempts (default: 3)
}

/**
 * TTS Provider error
 */
export class TTSProviderError extends Error {
  constructor(
    message: string,
    public code: string,
    public provider: string,
    public originalError?: Error
  ) {
    super(message)
    this.name = 'TTSProviderError'
    Object.setPrototypeOf(this, TTSProviderError.prototype)
  }
}

/**
 * Validation result
 */
export interface ValidationResult {
  valid: boolean
  errors: string[]
}
