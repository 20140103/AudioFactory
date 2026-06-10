/**
 * Mock TTS Provider
 * For development and testing when no real TTS provider is configured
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

    // Return a minimal WAV file (silence)
    // This is a 1-second silent WAV file (44.1kHz, 16-bit, mono)
    const sampleRate = 44100
    const duration = 1.0
    const numSamples = Math.floor(sampleRate * duration)
    const dataSize = numSamples * 2 // 16-bit = 2 bytes per sample

    const wavHeader = new ArrayBuffer(44)
    const view = new DataView(wavHeader)

    // WAV header
    const writeString = (offset: number, string: string) => {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i))
      }
    }

    writeString(0, 'RIFF')
    view.setUint32(4, 36 + dataSize, true)
    writeString(8, 'WAVE')
    writeString(12, 'fmt ')
    view.setUint32(16, 16, true) // fmt chunk size
    view.setUint16(20, 1, true) // audio format (PCM)
    view.setUint16(22, 1, true) // num channels (mono)
    view.setUint32(24, sampleRate, true)
    view.setUint32(28, sampleRate * 2, true) // byte rate
    view.setUint16(32, 2, true) // block align
    view.setUint16(34, 16, true) // bits per sample
    writeString(36, 'data')
    view.setUint32(40, dataSize, true)

    // Create silent audio data
    const audioData = new ArrayBuffer(44 + dataSize)
    new Uint8Array(audioData).set(new Uint8Array(wavHeader), 0)
    // Rest is zeros (silence)

    return {
      audioData,
      format: 'wav',
      duration: duration,
      sampleRate: sampleRate,
      bitrate: 1411, // 44.1kHz * 16-bit * 1 channel
    }
  }

  async testConnection(): Promise<boolean> {
    return true // Mock always works
  }
}
