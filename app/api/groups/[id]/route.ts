/**
 * GET /api/groups/[id] - Get group details
 * PUT /api/groups/[id] - Update group
 * DELETE /api/groups/[id] - Delete group
 */

import { NextRequest } from "next/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { withErrorHandling } from "@/lib/api/errors"
import { resolveApiUser } from "@/lib/api/auth"
import {
  countAudioInGroup,
  deleteGroup,
  findGroupByName,
  getGroupById,
  updateGroup,
} from "@/lib/db/groups"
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
  const { user, error } = await resolveApiUser(request)
  if (error || !user) return error!

  const group = await getGroupById(id, user.id)
  if (!group) {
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

  const { user, error } = await resolveApiUser(request)
  if (error || !user) return error!

  const existingGroup = await getGroupById(id, user.id)
  if (!existingGroup) {
    return errorResponse(ErrorCodes.NOT_FOUND, "Group not found", undefined, 404)
  }

  if (updates.name) {
    const duplicate = await findGroupByName(user.id, updates.name)
    if (duplicate && duplicate.id !== id) {
      return errorResponse(ErrorCodes.VALIDATION_ERROR, "分组名称已存在", { field: "name" }, 400)
    }
  }

  const updatedGroup = await updateGroup(id, user.id, updates)
  if (!updatedGroup) {
    return errorResponse(ErrorCodes.NOT_FOUND, "Group not found", undefined, 404)
  }

  return successResponse(updatedGroup, "分组更新成功")
}

async function deleteHandler(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { user, error } = await resolveApiUser(request)
  if (error || !user) return error!

  const existingGroup = await getGroupById(id, user.id)
  if (!existingGroup) {
    return errorResponse(ErrorCodes.NOT_FOUND, "Group not found", undefined, 404)
  }

  const fileCount = await countAudioInGroup(id, user.id)
  if (fileCount > 0) {
    return errorResponse(
      ErrorCodes.VALIDATION_ERROR,
      "无法删除包含文件的分组，请先移除所有文件",
      { fileCount },
      400
    )
  }

  await deleteGroup(id, user.id)
  return successResponse({ id }, "分组删除成功")
}

export const GET = withErrorHandling(getHandler)
export const PUT = withErrorHandling(putHandler)
export const DELETE = withErrorHandling(deleteHandler)
