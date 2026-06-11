/**
 * GET /api/templates - List user templates
 * POST /api/templates - Create new template
 */

import { NextRequest } from "next/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { withErrorHandling } from "@/lib/api/errors"
import { isTestMode, getMockTemplates } from "@/lib/api/test-mode"
import { resolveApiUser } from "@/lib/api/auth"
import { createTemplate, findTemplateByName, listTemplates } from "@/lib/db/templates"
import { z } from "zod"

const createTemplateSchema = z.object({
  name: z.string().min(1, "Template name is required").max(100, "Template name cannot exceed 100 characters"),
  description: z.string().max(500).optional(),
  languageCode: z.string().min(1, "Language code is required"),
  voiceId: z.string().min(1, "Voice ID is required"),
  style: z.string().optional().nullable(),
  speed: z.number().min(0.5).max(2.0).default(1.0),
})

async function getHandler(request: NextRequest) {
  if (isTestMode()) {
    return successResponse(getMockTemplates())
  }

  const { user, error } = await resolveApiUser(request)
  if (error || !user) return error!

  const templates = await listTemplates(user.id)
  return successResponse(templates)
}

async function postHandler(request: NextRequest) {
  const body = await request.json()
  const { name, description, languageCode, voiceId, style, speed } = createTemplateSchema.parse(body)

  if (isTestMode()) {
    const mockTemplates = getMockTemplates()
    if (mockTemplates.find((t) => t.name === name)) {
      return errorResponse(ErrorCodes.VALIDATION_ERROR, "模板名称已存在", { field: "name" }, 400)
    }
    return successResponse(
      {
        id: `template-${Date.now()}`,
        user_id: "test-user-id",
        name,
        description: description || null,
        language_code: languageCode,
        voice_id: voiceId,
        style: style || null,
        speed: speed || 1.0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      "模板创建成功（测试模式）"
    )
  }

  const { user, error } = await resolveApiUser(request)
  if (error || !user) return error!

  const existingTemplate = await findTemplateByName(user.id, name)
  if (existingTemplate) {
    return errorResponse(ErrorCodes.VALIDATION_ERROR, "模板名称已存在", { field: "name" }, 400)
  }

  const newTemplate = await createTemplate({
    user_id: user.id,
    name,
    description: description || null,
    language_code: languageCode,
    voice_id: voiceId,
    style: style || null,
    speed: speed || 1.0,
  })

  return successResponse(newTemplate, "模板创建成功")
}

export const GET = withErrorHandling(getHandler)
export const POST = withErrorHandling(postHandler)
