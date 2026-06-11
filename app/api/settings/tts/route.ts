/**
 * GET  /api/settings/tts — TTS platform config & status
 * PUT  /api/settings/tts — Save TTS platform config
 * POST /api/settings/tts — Test provider connection
 */

import { NextRequest } from "next/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import {
  validateRequest,
  updateTtsSettingsSchema,
  testTtsProviderSchema,
} from "@/lib/api/validation"
import { withErrorHandling } from "@/lib/api/errors"
import { resolveApiUser } from "@/lib/api/auth"
import { getTtsSettings, saveTtsSettings } from "@/lib/db/app-settings"
import { resetDefaultTTSProvider, testTTSProvider } from "@/lib/integrations/tts/factory"
import { TTS_PLATFORM_REGISTRY } from "@/lib/integrations/tts/registry"
import {
  hasAzureApiKey,
  mergeTtsSettings,
  mergeTtsSettingsUpdate,
  toPublicTtsSettings,
  type TtsSettings,
} from "@/lib/types/tts-settings"
import { isTestMode } from "@/lib/api/test-mode"
import { TTSProviderError } from "@/lib/integrations/tts/types"

function buildProviderStatus(settings: TtsSettings) {
  const azureKeyConfigured = hasAzureApiKey(settings)

  return TTS_PLATFORM_REGISTRY.map((platform) => {
    let configured = true
    let statusMessage = "可用"

    if (platform.id === "azure") {
      configured = azureKeyConfigured
      statusMessage = azureKeyConfigured ? "API Key 已配置" : "请在下方填写 Azure Speech API Key"
    }

    if (platform.id === "mock" && process.env.NODE_ENV === "production") {
      statusMessage = "生产环境不推荐"
    }

    return {
      id: platform.id,
      name: platform.name,
      description: platform.description,
      requiresApiKey: platform.requiresApiKey,
      configured,
      statusMessage,
      isActive: settings.activeProvider === platform.id,
    }
  })
}

function buildResponse(settings: TtsSettings) {
  return {
    settings: toPublicTtsSettings(settings),
    providers: buildProviderStatus(settings),
  }
}

async function getHandler(request: NextRequest) {
  if (isTestMode()) {
    const settings = mergeTtsSettings(null)
    return successResponse(buildResponse(settings))
  }

  const { user, error } = await resolveApiUser(request)
  if (error || !user) return error!

  const settings = await getTtsSettings()
  return successResponse(buildResponse(settings))
}

async function putHandler(request: NextRequest) {
  const body = await request.json()
  const partial = validateRequest(updateTtsSettingsSchema, body)

  if (isTestMode()) {
    resetDefaultTTSProvider()
    const settings = mergeTtsSettingsUpdate(mergeTtsSettings(null), partial)
    return successResponse(buildResponse(settings), "TTS 配置已保存")
  }

  const { user, error } = await resolveApiUser(request)
  if (error || !user) return error!

  const current = await getTtsSettings()
  const next = mergeTtsSettingsUpdate(current, partial)

  if (next.activeProvider === "azure" && !hasAzureApiKey(next)) {
    return errorResponse(
      ErrorCodes.VALIDATION_ERROR,
      "Azure Speech 需要先填写 API Key，或选择 Edge TTS",
      undefined,
      400
    )
  }

  const settings = await saveTtsSettings(next)
  resetDefaultTTSProvider()

  return successResponse(buildResponse(settings), "TTS 配置已保存")
}

async function postHandler(request: NextRequest) {
  const body = await request.json()
  const { provider, azure: azureOverride } = validateRequest(testTtsProviderSchema, body)

  if (isTestMode()) {
    return successResponse({ provider, connected: true }, "连接测试成功（测试模式）")
  }

  const { user, error } = await resolveApiUser(request)
  if (error || !user) return error!

  const current = await getTtsSettings()
  const testSettings = mergeTtsSettingsUpdate(current, {
    activeProvider: provider,
    azure: azureOverride,
  })

  if (provider === "azure" && !hasAzureApiKey(testSettings)) {
    return errorResponse(
      ErrorCodes.TTS_PROVIDER_ERROR,
      "请先填写 Azure API Key",
      undefined,
      400
    )
  }

  try {
    const connected = await testTTSProvider(provider, testSettings)
    if (!connected) {
      return errorResponse(
        ErrorCodes.TTS_PROVIDER_ERROR,
        "连接测试失败，请检查配置",
        { provider },
        502
      )
    }
    return successResponse({ provider, connected: true }, "连接测试成功")
  } catch (err) {
    const message =
      err instanceof TTSProviderError
        ? err.message
        : err instanceof Error
          ? err.message
          : "连接测试失败"
    return errorResponse(ErrorCodes.TTS_PROVIDER_ERROR, message, { provider }, 502)
  }
}

async function handler(request: NextRequest) {
  if (request.method === "GET") return getHandler(request)
  if (request.method === "PUT") return putHandler(request)
  if (request.method === "POST") return postHandler(request)
  return errorResponse(ErrorCodes.INVALID_INPUT, "Method not allowed", undefined, 405)
}

export const GET = withErrorHandling(handler)
export const PUT = withErrorHandling(handler)
export const POST = withErrorHandling(handler)
