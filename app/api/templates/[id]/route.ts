/**
 * GET /api/templates/[id] - Get template details
 * PUT /api/templates/[id] - Update template
 * DELETE /api/templates/[id] - Delete template
 */

import { NextRequest } from "next/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { withErrorHandling } from "@/lib/api/errors"
import { isTestMode, getMockTemplates } from "@/lib/api/test-mode"
import { resolveApiUser } from "@/lib/api/auth"
import {
  deleteTemplate,
  findTemplateByName,
  getTemplateById,
  updateTemplate,
} from "@/lib/db/templates"
import { z } from "zod"

const updateTemplateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional().nullable(),
  languageCode: z.string().min(1).optional(),
  voiceId: z.string().min(1).optional(),
  style: z.string().optional().nullable(),
  speed: z.number().min(0.5).max(2.0).optional(),
})

async function getHandler(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  if (isTestMode()) {
    const template = getMockTemplates().find((t) => t.id === id)
    if (!template) {
      return errorResponse(ErrorCodes.NOT_FOUND, "Template not found", undefined, 404)
    }
    return successResponse(template)
  }

  const { user, error } = await resolveApiUser(request)
  if (error || !user) return error!

  const template = await getTemplateById(id, user.id)
  if (!template) {
    return errorResponse(ErrorCodes.NOT_FOUND, "Template not found", undefined, 404)
  }

  return successResponse(template)
}

async function putHandler(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()
  const updates = updateTemplateSchema.parse(body)

  const { user, error } = await resolveApiUser(request)
  if (error || !user) return error!

  const existingTemplate = await getTemplateById(id, user.id)
  if (!existingTemplate) {
    return errorResponse(ErrorCodes.NOT_FOUND, "Template not found", undefined, 404)
  }

  if (updates.name) {
    const duplicate = await findTemplateByName(user.id, updates.name)
    if (duplicate && duplicate.id !== id) {
      return errorResponse(ErrorCodes.VALIDATION_ERROR, "模板名称已存在", { field: "name" }, 400)
    }
  }

  const updatedTemplate = await updateTemplate(id, user.id, {
    name: updates.name,
    description: updates.description,
    language_code: updates.languageCode,
    voice_id: updates.voiceId,
    style: updates.style,
    speed: updates.speed,
  })

  if (!updatedTemplate) {
    return errorResponse(ErrorCodes.NOT_FOUND, "Template not found", undefined, 404)
  }

  return successResponse(updatedTemplate, "模板更新成功")
}

async function deleteHandler(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { user, error } = await resolveApiUser(request)
  if (error || !user) return error!

  const existingTemplate = await getTemplateById(id, user.id)
  if (!existingTemplate) {
    return errorResponse(ErrorCodes.NOT_FOUND, "Template not found", undefined, 404)
  }

  await deleteTemplate(id, user.id)
  return successResponse({ id }, "模板删除成功")
}

export const GET = withErrorHandling(getHandler)
export const PUT = withErrorHandling(putHandler)
export const DELETE = withErrorHandling(deleteHandler)
