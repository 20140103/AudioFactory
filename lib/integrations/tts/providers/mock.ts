/**
 * Mock TTS Provider
 * For development and testing when no real TTS provider is configured
 */

import { buildToneWavBase64 } from '@/lib/audio/mock-wav'
import type { ITTSProvider } from '../provider.interface'
import type {
  Voice,
  GenerationParams,
  GenerationResult,
  ProviderConfig,
  ValidationResult,
} from '../types'
import { TTSProviderError } from '../types'

export class MockTTSProvider implements ITTSProvider {
  readonly name = 'mock'

  constructor(_config: ProviderConfig) {
    // Mock provider doesn't need configuration
  }

  isConfigured(): boolean {
    return true // Always available for development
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

    return {
      valid: errors.length === 0,
      errors,
    }
  }

  async getVoices(languageCode?: string): Promise<Voice[]> {
    // Return mock voices
    const mockVoices: Voice[] = [
      {
        id: 'mock-voice-1',
        name: 'Mock Voice 1',
        language: 'en-US',
        languageCode: 'en-US',
        gender: 'female',
        description: 'Mock voice for development',
      },
      {
        id: 'mock-voice-2',
        name: 'Mock Voice 2',
        language: 'zh-CN',
        languageCode: 'zh-CN',
        gender: 'male',
        description: 'Mock voice for development',
      },
    ]

    if (languageCode) {
      return mockVoices.filter((v) =>
        v.languageCode === languageCode || v.languageCode.startsWith(languageCode.split('-')[0])
      )
    }

    return mockVoices
  }

  async generate(params: GenerationParams): Promise<GenerationResult> {
    // Validate first
    const validation = await this.validateParams(params)
    if (!validation.valid) {
      throw new TTSProviderError(
        `Invalid parameters: ${validation.errors.join(', ')}`,
        'VALIDATION_ERROR',
        this.name
      )
    }

    // Simulate generation delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const duration = 1.0
    const sampleRate = 44100
    const wavBase64 = buildToneWavBase64(440, duration, 0.25)
    const audioData = Buffer.from(wavBase64, 'base64')

    return {
      audioData,
      format: 'wav',
      duration,
      sampleRate,
      bitrate: 1411,
    }
  }

  async testConnection(): Promise<boolean> {
    return true // Mock always works
  }
}
