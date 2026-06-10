/**
 * GET /api/groups/[id] - Get group details
 * PUT /api/groups/[id] - Update group
 * DELETE /api/groups/[id] - Delete group
 */

import { NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { withErrorHandling } from "@/lib/api/errors"
import { z } from "zod"

const updateGroupSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional().nullable(),
})

async function getHandler(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return errorResponse(ErrorCodes.UNAUTHORIZED, "Authentication required", undefined, 401)
  }

  const { data: group, error } = await supabase
    .from("user_groups")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (error || !group) {
    return errorResponse(ErrorCodes.NOT_FOUND, "Group not found", undefined, 404)
  }

  return successResponse(group)
}

async function putHandler(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()
  const updates = updateGroupSchema.parse(body)

  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return errorResponse(ErrorCodes.UNAUTHORIZED, "Authentication required", undefined, 401)
  }

  // Check if group exists and belongs to user
  const { data: existingGroup, error: fetchError } = await supabase
    .from("user_groups")
    .select("id")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (fetchError || !existingGroup) {
    return errorResponse(ErrorCodes.NOT_FOUND, "Group not found", undefined, 404)
  }

  // Check for duplicate name if name is being updated
  if (updates.name) {
    const { data: duplicateGroup } = await supabase
      .from("user_groups")
      .select("id")
      .eq("user_id", user.id)
      .eq("name", updates.name)
      .neq("id", id)
      .single()

    if (duplicateGroup) {
      return errorResponse(
        ErrorCodes.VALIDATION_ERROR,
        "分组名称已存在",
        { field: "name" },
        400
      )
    }
  }

  const { data: updatedGroup, error } = await supabase
    .from("user_groups")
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
      "Failed to update group",
      { message: error.message },
      500
    )
  }

  return successResponse(updatedGroup, "分组更新成功")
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

  // Check if group exists and belongs to user
  const { data: existingGroup, error: fetchError } = await supabase
    .from("user_groups")
    .select("id")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (fetchError || !existingGroup) {
    return errorResponse(ErrorCodes.NOT_FOUND, "Group not found", undefined, 404)
  }

  // Check if group has files
  const { count } = await supabase
    .from("audio_files")
    .select("*", { count: "exact", head: true })
    .eq("group_id", id)
    .eq("user_id", user.id)

  if (count && count > 0) {
    return errorResponse(
      ErrorCodes.VALIDATION_ERROR,
      "无法删除包含文件的分组，请先移除所有文件",
      { fileCount: count },
      400
    )
  }

  // Delete group
  const { error } = await supabase
    .from("user_groups")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)

  if (error) {
    return errorResponse(
      ErrorCodes.DATABASE_ERROR,
      "Failed to delete group",
      { message: error.message },
      500
    )
  }

  return successResponse({ id }, "分组删除成功")
}

export const GET = withErrorHandling(getHandler)
export const PUT = withErrorHandling(putHandler)
export const DELETE = withErrorHandling(deleteHandler)
