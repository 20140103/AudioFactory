/**
 * TTS Provider Interface
 * Defines the contract that all TTS providers must implement
 */

import type {
  Voice,
  GenerationParams,
  GenerationResult,
  ProviderConfig,
  ValidationResult,
} from './types'

/**
 * TTS Provider Interface
 * All TTS provider implementations must implement this interface
 */
export interface ITTSProvider {
  /**
   * Provider name/identifier
   */
  readonly name: string

  /**
   * Check if provider is configured and ready to use
   */
  isConfigured(): boolean

  /**
   * Validate generation parameters
   * @param params Generation parameters to validate
   * @returns Validation result with errors if any
   */
  validateParams(params: GenerationParams): Promise<ValidationResult>

  /**
   * Get available voices for a language
   * @param languageCode Language code (e.g., 'en-US', 'zh-CN')
   * @returns Array of available voices
   */
  getVoices(languageCode?: string): Promise<Voice[]>

  /**
   * Generate audio from text
   * @param params Generation parameters
   * @returns Generated audio result
   * @throws TTSProviderError if generation fails
   */
  generate(params: GenerationParams): Promise<GenerationResult>

  /**
   * Test provider connectivity and configuration
   * @returns true if provider is accessible
   */
  testConnection(): Promise<boolean>
}
