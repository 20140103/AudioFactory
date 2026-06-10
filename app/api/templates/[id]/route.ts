/**
 * GET /api/templates/[id] - Get template details
 * PUT /api/templates/[id] - Update template
 * DELETE /api/templates/[id] - Delete template
 */

import { NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { withErrorHandling } from "@/lib/api/errors"
import { isTestMode, getMockTemplates } from "@/lib/api/test-mode"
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

  // Test mode: return mock data
  if (isTestMode()) {
    const mockTemplates = getMockTemplates()
    const template = mockTemplates.find((t) => t.id === id)
    if (!template) {
      return errorResponse(ErrorCodes.NOT_FOUND, "Template not found", undefined, 404)
    }
    return successResponse(template)
  }

  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return errorResponse(ErrorCodes.UNAUTHORIZED, "Authentication required", undefined, 401)
  }

  const { data: template, error } = await supabase
    .from("templates")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (error || !template) {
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

  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return errorResponse(ErrorCodes.UNAUTHORIZED, "Authentication required", undefined, 401)
  }

  // Check if template exists and belongs to user
  const { data: existingTemplate, error: fetchError } = await supabase
    .from("templates")
    .select("id")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (fetchError || !existingTemplate) {
    return errorResponse(ErrorCodes.NOT_FOUND, "Template not found", undefined, 404)
  }

  // Check for duplicate name if name is being updated
  if (updates.name) {
    const { data: duplicateTemplate } = await supabase
      .from("templates")
      .select("id")
      .eq("user_id", user.id)
      .eq("name", updates.name)
      .neq("id", id)
      .single()

    if (duplicateTemplate) {
      return errorResponse(
        ErrorCodes.VALIDATION_ERROR,
        "模板名称已存在",
        { field: "name" },
        400
      )
    }
  }

  const { data: updatedTemplate, error } = await supabase
    .from("templates")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", user.id)
    .select()
    .single()

  if (error) {
    return errorResponse(
      ErrorCodes.DATABASE_ERROR,
      "Failed to update template",
      { message: error.message },
      500
    )
  }

  return successResponse(updatedTemplate, "模板更新成功")
}

async function deleteHandler(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return errorResponse(ErrorCodes.UNAUTHORIZED, "Authentication required", undefined, 401)
  }

  // Check if template exists and belongs to user
  const { data: existingTemplate, error: fetchError } = await supabase
    .from("templates")
    .select("id")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (fetchError || !existingTemplate) {
    return errorResponse(ErrorCodes.NOT_FOUND, "Template not found", undefined, 404)
  }

  // Delete template
  const { error } = await supabase
    .from("templates")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)

  if (error) {
    return errorResponse(
      ErrorCodes.DATABASE_ERROR,
      "Failed to delete template",
      { message: error.message },
      500
    )
  }

  return successResponse({ id }, "模板删除成功")
}

export const GET = withErrorHandling(getHandler)
export const PUT = withErrorHandling(putHandler)
export const DELETE = withErrorHandling(deleteHandler)
