/**
 * Edge TTS Provider
 * Uses Microsoft Edge Read Aloud API (cognitiveservices v1) — free, no API key required.
 */

import { listEdgeVoices, synthesizeEdgeSpeech } from "./edge-client"
import type { ITTSProvider } from "../provider.interface"
import type {
  Voice,
  GenerationParams,
  GenerationResult,
  ProviderConfig,
  ValidationResult,
} from "../types"
import { TTSProviderError } from "../types"

function speedToRate(speed: number): string {
  const pct = (speed - 1) * 100
  return `${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%`
}

export class EdgeTTSProvider implements ITTSProvider {
  readonly name = "edge"
  private config: Required<Pick<ProviderConfig, "timeout">>

  constructor(config: ProviderConfig = {}) {
    this.config = {
      timeout: config.timeout || 30000,
    }
  }

  isConfigured(): boolean {
    return true
  }

  async validateParams(params: GenerationParams): Promise<ValidationResult> {
    const errors: string[] = []

    if (!params.text || params.text.trim().length === 0) {
      errors.push("Text is required and cannot be empty")
    }

    if (params.text.length > 5000) {
      errors.push("Text length cannot exceed 5000 characters")
    }

    if (!params.languageCode) {
      errors.push("Language code is required")
    }

    if (!params.voiceId) {
      errors.push("Voice ID is required")
    }

    if (params.speed !== undefined && (params.speed < 0.5 || params.speed > 2.0)) {
      errors.push("Speed must be between 0.5 and 2.0")
    }

    return {
      valid: errors.length === 0,
      errors,
    }
  }

  async getVoices(languageCode?: string): Promise<Voice[]> {
    try {
      let voices = await listEdgeVoices()

      if (languageCode) {
        const prefix = languageCode.split("-")[0]
        voices = voices.filter(
          (v) => v.Locale === languageCode || v.Locale.startsWith(prefix)
        )
      }

      return voices.map((v) => ({
        id: v.ShortName,
        name: v.FriendlyName,
        language: v.Locale,
        languageCode: v.Locale,
        gender: v.Gender === "Male" ? "male" : "female",
      }))
    } catch (error) {
      throw new TTSProviderError(
        `Failed to get voices: ${error instanceof Error ? error.message : "Unknown error"}`,
        "VOICE_FETCH_ERROR",
        this.name,
        error instanceof Error ? error : undefined
      )
    }
  }

  async generate(params: GenerationParams): Promise<GenerationResult> {
    const validation = await this.validateParams(params)
    if (!validation.valid) {
      throw new TTSProviderError(
        `Invalid parameters: ${validation.errors.join(", ")}`,
        "VALIDATION_ERROR",
        this.name
      )
    }

    try {
      const audioData = await synthesizeEdgeSpeech(
        params.text,
        params.voiceId,
        speedToRate(params.speed ?? 1),
        this.config.timeout
      )

      return {
        audioData,
        format: "mp3",
        duration: undefined,
        sampleRate: 24000,
        bitrate: 48,
      }
    } catch (error) {
      if (error instanceof TTSProviderError) {
        throw error
      }
      throw new TTSProviderError(
        `Audio generation failed: ${error instanceof Error ? error.message : "Unknown error"}`,
        "GENERATION_ERROR",
        this.name,
        error instanceof Error ? error : undefined
      )
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      const voices = await listEdgeVoices()
      return voices.length > 0
    } catch {
      return false
    }
  }
}
