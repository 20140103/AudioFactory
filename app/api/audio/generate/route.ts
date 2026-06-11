/**
 * POST /api/audio/generate
 */

import { NextRequest } from "next/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { validateRequest, generateAudioSchema } from "@/lib/api/validation"
import { withErrorHandling } from "@/lib/api/errors"
import { getDefaultTTSProvider } from "@/lib/integrations/tts/factory"
import { TTSProviderError } from "@/lib/integrations/tts/types"
import { isTestMode, getMockUser, getMockAudioUrl } from "@/lib/api/test-mode"
import {
  getAnonymousRateLimiter,
  getAuthenticatedRateLimiter,
} from "@/lib/integrations/rate-limit"
import { getSessionUserFromRequest } from "@/lib/auth/server"
import { insertAudioFile } from "@/lib/db/audio-files"
import { incrementQuotaUsed } from "@/lib/db/users"
import { encodeAudioBase64, MAX_D1_AUDIO_BYTES } from "@/lib/audio/base64"

const GUEST_LIMITS = {
  maxTextLength: 500,
  maxDailyGenerations: 10,
}

async function handler(request: NextRequest) {
  if (request.method !== "POST") {
    return errorResponse(ErrorCodes.INVALID_INPUT, "Method not allowed", undefined, 405)
  }

  if (isTestMode()) {
    try {
      const body = (await request.json()) as Record<string, unknown>
      const text = String(body.text ?? "")
      const languageCode = String(body.languageCode ?? "zh-CN")
      const voiceId = String(body.voiceId ?? "zh-CN-XiaoxiaoNeural")
      const style = body.style != null ? String(body.style) : undefined
      const speed = Number(body.speed ?? 1.0)

      const mockUser = getMockUser()
      const mockAudioId = `test-audio-${Date.now()}`
      const mockUrl = getMockAudioUrl(mockAudioId)

      await new Promise((resolve) => setTimeout(resolve, 500))

      return successResponse(
        {
          id: mockUser.id ? mockAudioId : null,
          url: mockUrl,
          filename: `audio-${Date.now()}.mp3`,
          duration: Math.max(1, Math.min(10, (text.length || 10) * 0.1)),
          format: "mp3",
          languageCode,
          voiceId,
          style: style || null,
          speed: speed || 1.0,
        },
        "音频生成成功（测试模式）"
      )
    } catch (error) {
      return errorResponse(
        ErrorCodes.INVALID_INPUT,
        "Invalid request body",
        { message: error instanceof Error ? error.message : "Unknown error" },
        400
      )
    }
  }

  const user = await getSessionUserFromRequest(request)
  const body = await request.json()
  const { text, languageCode, voiceId, style, speed } = validateRequest(generateAudioSchema, body)

  if (!user) {
    if (text.length > GUEST_LIMITS.maxTextLength) {
      return errorResponse(
        ErrorCodes.VALIDATION_ERROR,
        `访客文本长度限制为 ${GUEST_LIMITS.maxTextLength} 字符`,
        { maxLength: GUEST_LIMITS.maxTextLength },
        400
      )
    }

    const anonymousRateLimiter = await getAnonymousRateLimiter()
    if (anonymousRateLimiter) {
      const ip =
        request.headers.get("x-forwarded-for") ||
        request.headers.get("x-real-ip") ||
        request.headers.get("cf-connecting-ip") ||
        "unknown"
      const { success: rateLimitSuccess } = await anonymousRateLimiter.limit(ip)
      if (!rateLimitSuccess) {
        return errorResponse(
          ErrorCodes.RATE_LIMIT_EXCEEDED,
          "请求过于频繁，请稍后再试（访客限制：10次/分钟）",
          undefined,
          429
        )
      }
    }
  } else {
    const authenticatedRateLimiter = await getAuthenticatedRateLimiter()
    if (authenticatedRateLimiter) {
      const { success: rateLimitSuccess } = await authenticatedRateLimiter.limit(user.id)
      if (!rateLimitSuccess) {
        return errorResponse(
          ErrorCodes.RATE_LIMIT_EXCEEDED,
          "请求过于频繁，请稍后再试",
          undefined,
          429
        )
      }
    }
  }

  const ttsProvider = getDefaultTTSProvider()
  if (!ttsProvider || !ttsProvider.isConfigured()) {
    return errorResponse(
      ErrorCodes.TTS_PROVIDER_ERROR,
      "TTS provider is not configured",
      undefined,
      503
    )
  }

  let generationResult
  try {
    generationResult = await ttsProvider.generate({
      text,
      languageCode,
      voiceId,
      style,
      speed: speed || 1.0,
    })
  } catch (error) {
    if (error instanceof TTSProviderError) {
      return errorResponse(
        ErrorCodes.TTS_PROVIDER_ERROR,
        `音频生成失败: ${error.message}`,
        { provider: error.provider, code: error.code },
        500
      )
    }
    return errorResponse(
      ErrorCodes.TTS_GENERATION_FAILED,
      "音频生成失败",
      { message: error instanceof Error ? error.message : "Unknown error" },
      500
    )
  }

  const audioBuffer =
    generationResult.audioData instanceof ArrayBuffer
      ? Buffer.from(generationResult.audioData)
      : generationResult.audioData

  if (audioBuffer.length > MAX_D1_AUDIO_BYTES) {
    return errorResponse(
      ErrorCodes.VALIDATION_ERROR,
      `音频文件过大（最大 ${MAX_D1_AUDIO_BYTES / 1024 / 1024}MB），请缩短文本`,
      { maxBytes: MAX_D1_AUDIO_BYTES },
      400
    )
  }

  const contentBase64 = encodeAudioBase64(audioBuffer)
  const voices = await ttsProvider.getVoices(languageCode).catch(() => [])
  const voice = voices.find((v) => v.id === voiceId)
  const voiceName = voice?.name || voiceId

  let audioFileId: string
  try {
    const audioFile = await insertAudioFile({
      user_id: user?.id ?? null,
      title: text.substring(0, 100),
      source_text: text,
      language_code: languageCode,
      voice_id: voiceId,
      voice_name: voiceName,
      style: style || null,
      speed: speed || 1.0,
      file_size: audioBuffer.length,
      duration: generationResult.duration || null,
      format: generationResult.format,
      content_base64: contentBase64,
    })
    audioFileId = audioFile.id

    if (user) {
      await incrementQuotaUsed(user.id, text.length)
    }
  } catch (dbError) {
    console.error("Failed to save audio to D1:", dbError)
    return errorResponse(
      ErrorCodes.STORAGE_ERROR,
      "音频存储失败",
      { message: dbError instanceof Error ? dbError.message : "Unknown error" },
      500
    )
  }

  const downloadUrl = `/api/audio/${audioFileId}/download`

  return successResponse(
    {
      id: audioFileId,
      url: downloadUrl,
      format: generationResult.format,
      duration: generationResult.duration,
      fileSize: audioBuffer.length,
      sampleRate: generationResult.sampleRate,
      bitrate: generationResult.bitrate,
    },
    "音频生成成功"
  )
}

export const POST = withErrorHandling(handler)
