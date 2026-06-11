/**
 * POST /api/audio/generate
 * save=false → preview only (TTS, no DB)
 * save=true  → persist (uses audioBase64 from preview when provided)
 */

import { NextRequest } from "next/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { validateRequest, generateAudioSchema } from "@/lib/api/validation"
import { withErrorHandling } from "@/lib/api/errors"
import { resolveTTSProvider } from "@/lib/integrations/tts/factory"
import { TTSProviderError } from "@/lib/integrations/tts/types"
import type { GenerationResult } from "@/lib/integrations/tts/types"
import { isTestMode, getMockUser, getMockAudioUrl } from "@/lib/api/test-mode"
import {
  getAnonymousRateLimiter,
  getAuthenticatedRateLimiter,
} from "@/lib/integrations/rate-limit"
import { getSessionUserFromRequest } from "@/lib/auth/server"
import { insertAudioFile } from "@/lib/db/audio-files"
import { incrementQuotaUsed } from "@/lib/db/users"
import { decodeAudioBase64, encodeAudioBase64, MAX_D1_AUDIO_BYTES } from "@/lib/audio/base64"
import { deletePreviewSession, getPreviewSession, storePreviewSession } from "@/lib/audio/preview-cache"

function bufferFromGeneration(result: GenerationResult): Buffer {
  return result.audioData instanceof ArrayBuffer
    ? Buffer.from(result.audioData)
    : result.audioData
}

async function applyRateLimit(
  request: NextRequest,
  userId: string | null
): Promise<Awaited<ReturnType<typeof errorResponse>> | null> {
  if (userId) {
    const limiter = await getAuthenticatedRateLimiter()
    if (limiter) {
      const { success } = await limiter.limit(userId)
      if (!success) {
        return errorResponse(
          ErrorCodes.RATE_LIMIT_EXCEEDED,
          "请求过于频繁，请稍后再试",
          undefined,
          429
        )
      }
    }
    return null
  }

  const limiter = await getAnonymousRateLimiter()
  if (limiter) {
    const ip =
      request.headers.get("x-forwarded-for") ||
      request.headers.get("x-real-ip") ||
      request.headers.get("cf-connecting-ip") ||
      "unknown"
    const { success } = await limiter.limit(ip)
    if (!success) {
      return errorResponse(
        ErrorCodes.RATE_LIMIT_EXCEEDED,
        "请求过于频繁，请稍后再试（访客限制：10次/分钟）",
        undefined,
        429
      )
    }
  }
  return null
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
      const save = body.save === true

      const mockUser = getMockUser()
      const mockAudioId = `test-audio-${Date.now()}`
      const mockUrl = getMockAudioUrl(mockAudioId)
      const duration = Math.max(1, Math.min(10, (text.length || 10) * 0.1))

      await new Promise((resolve) => setTimeout(resolve, 500))

      if (!save) {
        return successResponse(
          {
            saved: false,
            url: mockUrl,
            format: "mp3",
            duration,
            fileSize: 1024,
            languageCode,
            voiceId,
            style: style || null,
            speed: speed || 1.0,
          },
          "试听音频已生成"
        )
      }

      if (!mockUser.id) {
        return errorResponse(
          ErrorCodes.FORBIDDEN,
          "访客无法保存音频，请注册后使用",
          undefined,
          403
        )
      }

      return successResponse(
        {
          saved: true,
          id: mockUser.id ? mockAudioId : null,
          url: mockUrl,
          format: "mp3",
          duration,
          fileSize: 1024,
          languageCode,
          voiceId,
          style: style || null,
          speed: speed || 1.0,
        },
        "音频已保存"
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
  const {
    text,
    languageCode,
    voiceId,
    style,
    speed,
    save,
    previewId,
    audioBase64: previewBase64,
    format: previewFormat,
    duration: previewDuration,
    groupId,
  } = validateRequest(generateAudioSchema, body)

  if (save && !user) {
    return errorResponse(
      ErrorCodes.FORBIDDEN,
      "访客无法保存音频，请注册后使用",
      undefined,
      403
    )
  }

  const rateLimitError = await applyRateLimit(request, user?.id ?? null)
  if (rateLimitError) return rateLimitError

  const ttsProvider = await resolveTTSProvider()
  if (!ttsProvider || !ttsProvider.isConfigured()) {
    return errorResponse(
      ErrorCodes.TTS_PROVIDER_ERROR,
      "TTS provider is not configured",
      undefined,
      503
    )
  }

  const voices = await ttsProvider.getVoices(languageCode).catch(() => [])
  const voice = voices.find((v) => v.id === voiceId)
  const voiceName = voice?.name || voiceId

  let audioBuffer: Buffer
  let format: string
  let duration: number | null
  let sampleRate: number | undefined
  let bitrate: number | undefined
  let contentBase64ForSave: string | undefined

  if (save && previewId) {
    const session = await getPreviewSession(previewId, user?.id ?? null)
    if (!session) {
      return errorResponse(
        ErrorCodes.VALIDATION_ERROR,
        "试听已过期，请重新试听后保存",
        undefined,
        400
      )
    }
    if (
      session.text !== text ||
      session.languageCode !== languageCode ||
      session.voiceId !== voiceId ||
      (session.style ?? null) !== (style ?? null) ||
      session.speed !== (speed || 1.0)
    ) {
      return errorResponse(
        ErrorCodes.VALIDATION_ERROR,
        "参数已变更，请重新试听后保存",
        undefined,
        400
      )
    }
    audioBuffer = Buffer.from(decodeAudioBase64(session.audioBase64))
    format = session.format
    duration = session.duration
    contentBase64ForSave = session.audioBase64
  } else if (save && previewBase64) {
    audioBuffer = Buffer.from(decodeAudioBase64(previewBase64))
    format = previewFormat || "mp3"
    duration = typeof previewDuration === "number" ? previewDuration : null
  } else {
    let generationResult: GenerationResult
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

    audioBuffer = bufferFromGeneration(generationResult)
    format = generationResult.format
    duration = generationResult.duration ?? null
    sampleRate = generationResult.sampleRate
    bitrate = generationResult.bitrate
  }

  if (audioBuffer.length > MAX_D1_AUDIO_BYTES) {
    return errorResponse(
      ErrorCodes.VALIDATION_ERROR,
      `音频文件过大（最大 ${MAX_D1_AUDIO_BYTES / 1024 / 1024}MB），请缩短文本`,
      { maxBytes: MAX_D1_AUDIO_BYTES },
      400
    )
  }

  if (!save) {
    const contentBase64 = encodeAudioBase64(audioBuffer)
    const previewSessionId = await storePreviewSession({
      userId: user?.id ?? null,
      text,
      languageCode,
      voiceId,
      style: style ?? null,
      speed: speed || 1.0,
      audioBase64: contentBase64,
      format,
      duration,
      fileSize: audioBuffer.length,
    })

    return successResponse(
      {
        saved: false,
        previewId: previewSessionId ?? undefined,
        audioBase64: contentBase64,
        format,
        duration,
        fileSize: audioBuffer.length,
        sampleRate,
        bitrate,
      },
      "试听音频已生成"
    )
  }

  const contentBase64 = contentBase64ForSave ?? previewBase64 ?? encodeAudioBase64(audioBuffer)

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
      duration,
      format,
      group_id: groupId ?? null,
      content_base64: contentBase64,
    })

    if (user) {
      await incrementQuotaUsed(user.id, text.length)
    }

    const downloadUrl = `/api/audio/${audioFile.id}/download`

    if (previewId) {
      await deletePreviewSession(previewId)
    }

    return successResponse(
      {
        saved: true,
        id: audioFile.id,
        url: downloadUrl,
        format,
        duration,
        fileSize: audioBuffer.length,
        sampleRate,
        bitrate,
      },
      "音频已保存"
    )
  } catch (dbError) {
    console.error("Failed to save audio to D1:", dbError)
    return errorResponse(
      ErrorCodes.STORAGE_ERROR,
      "音频存储失败",
      { message: dbError instanceof Error ? dbError.message : "Unknown error" },
      500
    )
  }
}

export const POST = withErrorHandling(handler)
