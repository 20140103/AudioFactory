/**
 * POST /api/audio/generate
 * Generate audio from text using TTS provider
 * Based on Story 1.5: 音频生成 API 集成
 */

import { NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { validateRequest, generateAudioSchema } from "@/lib/api/validation"
import { withErrorHandling } from "@/lib/api/errors"
import { getDefaultTTSProvider } from "@/lib/integrations/tts/factory"
import { TTSProviderError } from "@/lib/integrations/tts/types"
import { isTestMode, getMockUser, getMockAudioUrl } from "@/lib/api/test-mode"
// Rate limiting (optional - only if Upstash Redis is configured)
let anonymousRateLimiter: any = null
let authenticatedRateLimiter: any = null

try {
  const { Ratelimit } = require("@upstash/ratelimit")
  const { Redis } = require("@upstash/redis")

  // Only initialize if Redis environment variables are set
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    anonymousRateLimiter = new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(10, "1 m"),
      analytics: true,
    })

    authenticatedRateLimiter = new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(60, "1 m"),
      analytics: true,
    })
  }
} catch (error) {
  // Rate limiting not available, will skip rate limit checks
  console.warn("Rate limiting not configured, skipping rate limit checks")
}

// Guest limits
const GUEST_LIMITS = {
  maxTextLength: 500,
  maxDailyGenerations: 10,
}

async function handler(request: NextRequest) {
  if (request.method !== "POST") {
    return errorResponse(ErrorCodes.INVALID_INPUT, "Method not allowed", undefined, 405)
  }

  // Test mode: return mock response (before any Supabase calls)
  if (isTestMode()) {
    try {
      const body = await request.json()
      const { text = "", languageCode = "zh-CN", voiceId = "zh-CN-XiaoxiaoNeural", style, speed = 1.0 } = body

      const mockUser = getMockUser()
      const mockAudioId = `test-audio-${Date.now()}`
      const mockUrl = getMockAudioUrl(mockAudioId)

      // Simulate generation delay
      await new Promise((resolve) => setTimeout(resolve, 500))

      return successResponse(
        {
          id: mockUser.id ? mockAudioId : null,
          url: mockUrl,
          filename: `audio-${Date.now()}.mp3`,
          duration: Math.max(1, Math.min(10, (text.length || 10) * 0.1)), // Estimate duration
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

  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  // Validate request body
  const body = await request.json()
  const { text, languageCode, voiceId, style, speed } = validateRequest(
    generateAudioSchema,
    body
  )

  // Check guest limits if not authenticated
  if (!user) {
    // Check text length limit for guests
    if (text.length > GUEST_LIMITS.maxTextLength) {
      return errorResponse(
        ErrorCodes.VALIDATION_ERROR,
        `访客文本长度限制为 ${GUEST_LIMITS.maxTextLength} 字符`,
        { maxLength: GUEST_LIMITS.maxTextLength },
        400
      )
    }

    // Rate limiting for anonymous users (if configured)
    if (anonymousRateLimiter) {
      const ip = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown"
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

    // TODO: Check daily generation count for guests (would need to track in database)
  } else {
    // Rate limiting for authenticated users (if configured)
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

    // TODO: Check user quota (would need to query user_profiles table)
  }

  // Get TTS provider
  const ttsProvider = getDefaultTTSProvider()
  if (!ttsProvider || !ttsProvider.isConfigured()) {
    return errorResponse(
      ErrorCodes.TTS_PROVIDER_ERROR,
      "TTS provider is not configured",
      undefined,
      503
    )
  }

  // Generate audio using TTS provider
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

  // Convert ArrayBuffer to Buffer if needed
  const audioBuffer =
    generationResult.audioData instanceof ArrayBuffer
      ? Buffer.from(generationResult.audioData)
      : generationResult.audioData

  // Store audio file in Supabase Storage
  const storagePath = user
    ? `users/${user.id}/${Date.now()}-${crypto.randomUUID()}.${generationResult.format}`
    : `temp/${Date.now()}-${crypto.randomUUID()}.${generationResult.format}`

  const { data: uploadData, error: uploadError } = await supabase.storage
    .from("audio-files")
    .upload(storagePath, audioBuffer, {
      contentType: `audio/${generationResult.format}`,
      upsert: false,
    })

  if (uploadError) {
    console.error("Failed to upload audio file:", uploadError)
    return errorResponse(
      ErrorCodes.STORAGE_ERROR,
      "音频文件存储失败",
      { message: uploadError.message },
      500
    )
  }

  // For authenticated users, save metadata to database
  let audioFileId: string | null = null
  if (user) {
    // Get voice name from provider (optional)
    const voices = await ttsProvider.getVoices(languageCode).catch(() => [])
    const voice = voices.find((v) => v.id === voiceId)
    const voiceName = voice?.name || voiceId

    // Create audio file record
    const { data: audioFile, error: dbError } = await supabase
      .from("audio_files")
      .insert({
        user_id: user.id,
        title: text.substring(0, 100), // Use first 100 chars as title
        source_text: text,
        language_code: languageCode,
        voice_id: voiceId,
        voice_name: voiceName,
        style: style || null,
        speed: speed || 1.0,
        storage_path: storagePath,
        file_size: audioBuffer.length,
        duration: generationResult.duration || null,
        format: generationResult.format,
      })
      .select()
      .single()

    if (dbError) {
      console.error("Failed to save audio file metadata:", dbError)
      // Don't fail the request, but log the error
    } else {
      audioFileId = audioFile.id
    }

    // Update user quota (increment quota_used by text length)
    // First try RPC function, then fallback to direct update
    const { error: rpcError } = await supabase.rpc("increment_quota_used", {
      user_id: user.id,
      amount: text.length
    }).catch(() => ({ error: { message: "RPC function not available" } }))

    if (rpcError) {
      // Fallback: Get current quota and update
      const { data: profile, error: fetchError } = await supabase
        .from("user_profiles")
        .select("quota_used")
        .eq("user_id", user.id)
        .single()

      if (!fetchError && profile) {
        const { error: updateError } = await supabase
          .from("user_profiles")
          .update({
            quota_used: (profile.quota_used || 0) + text.length,
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", user.id)

        if (updateError) {
          console.error("Failed to update quota:", updateError)
        }
      } else {
        console.error("Failed to fetch profile for quota update:", fetchError)
      }
    }
  }

  // Generate signed URL for download (valid for 1 hour)
  const { data: signedUrlData, error: urlError } = await supabase.storage
    .from("audio-files")
    .createSignedUrl(storagePath, 3600)

  if (urlError || !signedUrlData) {
    console.error("Failed to generate signed URL:", urlError)
    // Return storage path instead, client can use download endpoint
  }

  return successResponse(
    {
      id: audioFileId,
      url: signedUrlData?.signedUrl || `/api/audio/${audioFileId || "temp"}/download`,
      storagePath,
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
