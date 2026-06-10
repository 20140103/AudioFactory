/**
 * GET /api/groups - List user groups
 * POST /api/groups - Create new group
 */

import { NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { withErrorHandling } from "@/lib/api/errors"
import { isTestMode, getMockUser, getMockGroups } from "@/lib/api/test-mode"
import { z } from "zod"

const createGroupSchema = z.object({
  name: z.string().min(1, "Group name is required").max(100, "Group name cannot exceed 100 characters"),
  description: z.string().max(500, "Description cannot exceed 500 characters").optional(),
})

async function getHandler(request: NextRequest) {
  if (request.method !== "GET") {
    return errorResponse(ErrorCodes.INVALID_INPUT, "Method not allowed", undefined, 405)
  }

  // Test mode: return mock data (bypass auth check)
  if (isTestMode()) {
    return successResponse(getMockGroups())
  }

  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return errorResponse(ErrorCodes.UNAUTHORIZED, "Authentication required", undefined, 401)
  }

  const { data: groups, error } = await supabase
    .from("user_groups")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  if (error) {
    return errorResponse(
      ErrorCodes.DATABASE_ERROR,
      "Failed to fetch groups",
      { message: error.message },
      500
    )
  }

  return successResponse(groups || [])
}

async function postHandler(request: NextRequest) {
  if (request.method !== "POST") {
    return errorResponse(ErrorCodes.INVALID_INPUT, "Method not allowed", undefined, 405)
  }

  const body = await request.json()
  const { name, description } = createGroupSchema.parse(body)

  // Test mode: return mock data
  if (isTestMode()) {
    const mockUser = getMockUser()
    const mockGroups = getMockGroups()

    // Check for duplicate name in mock data
    const existingGroup = mockGroups.find((g) => g.name === name)
    if (existingGroup) {
      return errorResponse(
        ErrorCodes.VALIDATION_ERROR,
        "分组名称已存在",
        { field: "name" },
        400
      )
    }

    const newGroup = {
      id: `group-${Date.now()}`,
      user_id: mockUser.id,
      name,
      description: description || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    return successResponse(newGroup, "分组创建成功（测试模式）")
  }

  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return errorResponse(ErrorCodes.UNAUTHORIZED, "Authentication required", undefined, 401)
  }

  // Check for duplicate name
  const { data: existingGroup } = await supabase
    .from("user_groups")
    .select("id")
    .eq("user_id", user.id)
    .eq("name", name)
    .single()

  if (existingGroup) {
    return errorResponse(
      ErrorCodes.VALIDATION_ERROR,
      "分组名称已存在",
      { field: "name" },
      400
    )
  }

  const { data: newGroup, error } = await supabase
    .from("user_groups")
    .insert({
      user_id: user.id,
      name,
      description: description || null,
    })
    .select()
    .single()

  if (error) {
    return errorResponse(
      ErrorCodes.DATABASE_ERROR,
      "Failed to create group",
      { message: error.message },
      500
    )
  }

  return successResponse(newGroup, "分组创建成功")
}

export const GET = withErrorHandling(getHandler)
export const POST = withErrorHandling(postHandler)
