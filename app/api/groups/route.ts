/**
 * GET /api/groups - List user groups
 * POST /api/groups - Create new group
 */

import { NextRequest } from "next/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { withErrorHandling } from "@/lib/api/errors"
import { isTestMode, getMockGroups } from "@/lib/api/test-mode"
import { resolveApiUser } from "@/lib/api/auth"
import { createGroup, findGroupByName, listGroups } from "@/lib/db/groups"
import { z } from "zod"

const createGroupSchema = z.object({
  name: z.string().min(1, "Group name is required").max(100, "Group name cannot exceed 100 characters"),
  description: z.string().max(500, "Description cannot exceed 500 characters").optional(),
})

async function getHandler(request: NextRequest) {
  if (isTestMode()) {
    return successResponse(getMockGroups())
  }

  const { user, error } = await resolveApiUser(request)
  if (error || !user) return error!

  const groups = await listGroups(user.id)
  return successResponse(groups)
}

async function postHandler(request: NextRequest) {
  const body = await request.json()
  const { name, description } = createGroupSchema.parse(body)

  if (isTestMode()) {
    const mockGroups = getMockGroups()
    if (mockGroups.find((g) => g.name === name)) {
      return errorResponse(ErrorCodes.VALIDATION_ERROR, "分组名称已存在", { field: "name" }, 400)
    }
    return successResponse(
      {
        id: `group-${Date.now()}`,
        user_id: "test-user-id",
        name,
        description: description || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      "分组创建成功（测试模式）"
    )
  }

  const { user, error } = await resolveApiUser(request)
  if (error || !user) return error!

  const existingGroup = await findGroupByName(user.id, name)
  if (existingGroup) {
    return errorResponse(ErrorCodes.VALIDATION_ERROR, "分组名称已存在", { field: "name" }, 400)
  }

  const newGroup = await createGroup({
    user_id: user.id,
    name,
    description: description || null,
  })

  return successResponse(newGroup, "分组创建成功")
}

export const GET = withErrorHandling(getHandler)
export const POST = withErrorHandling(postHandler)
