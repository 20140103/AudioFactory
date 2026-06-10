/**
 * GET /api/templates - List user templates
 * POST /api/templates - Create new template
 */

import { NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { withErrorHandling } from "@/lib/api/errors"
import { isTestMode, getMockUser, getMockTemplates } from "@/lib/api/test-mode"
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
  if (request.method !== "GET") {
    return errorResponse(ErrorCodes.INVALID_INPUT, "Method not allowed", undefined, 405)
  }

  // Test mode: return mock data (bypass auth check)
  if (isTestMode()) {
    return successResponse(getMockTemplates())
  }

  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return errorResponse(ErrorCodes.UNAUTHORIZED, "Authentication required", undefined, 401)
  }

  const { data: templates, error } = await supabase
    .from("templates")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  if (error) {
    return errorResponse(
      ErrorCodes.DATABASE_ERROR,
      "Failed to fetch templates",
      { message: error.message },
      500
    )
  }

  return successResponse(templates || [])
}

async function postHandler(request: NextRequest) {
  if (request.method !== "POST") {
    return errorResponse(ErrorCodes.INVALID_INPUT, "Method not allowed", undefined, 405)
  }

  const body = await request.json()
  const { name, description, languageCode, voiceId, style, speed } = createTemplateSchema.parse(body)

  // Test mode: return mock data
  if (isTestMode()) {
    const mockUser = getMockUser()
    const mockTemplates = getMockTemplates()

    // Check for duplicate name in mock data
    const existingTemplate = mockTemplates.find((t) => t.name === name)
    if (existingTemplate) {
      return errorResponse(
        ErrorCodes.VALIDATION_ERROR,
        "模板名称已存在",
        { field: "name" },
        400
      )
    }

    const newTemplate = {
      id: `template-${Date.now()}`,
      user_id: mockUser.id,
      name,
      description: description || null,
      language_code: languageCode,
      voice_id: voiceId,
      style: style || null,
      speed: speed || 1.0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    return successResponse(newTemplate, "模板创建成功（测试模式）")
  }

  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return errorResponse(ErrorCodes.UNAUTHORIZED, "Authentication required", undefined, 401)
  }

  // Check for duplicate name
  const { data: existingTemplate } = await supabase
    .from("templates")
    .select("id")
    .eq("user_id", user.id)
    .eq("name", name)
    .single()

  if (existingTemplate) {
    return errorResponse(
      ErrorCodes.VALIDATION_ERROR,
      "模板名称已存在",
      { field: "name" },
      400
    )
  }

  const { data: newTemplate, error } = await supabase
    .from("templates")
    .insert({
      user_id: user.id,
      name,
      description: description || null,
      language_code: languageCode,
      voice_id: voiceId,
      style: style || null,
      speed: speed || 1.0,
    })
    .select()
    .single()

  if (error) {
    return errorResponse(
      ErrorCodes.DATABASE_ERROR,
      "Failed to create template",
      { message: error.message },
      500
    )
  }

  return successResponse(newTemplate, "模板创建成功")
}

export const GET = withErrorHandling(getHandler)
export const POST = withErrorHandling(postHandler)
