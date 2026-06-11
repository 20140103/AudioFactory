/**
 * PUT /api/users/password — change password for logged-in user
 */

import { NextRequest } from "next/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { validateRequest, changePasswordSchema } from "@/lib/api/validation"
import { withErrorHandling } from "@/lib/api/errors"
import { resolveApiUser } from "@/lib/api/auth"
import { findUserById, updateUserPassword } from "@/lib/db/users"
import { verifyPassword } from "@/lib/auth/password"
import { isTestMode } from "@/lib/api/test-mode"

async function handler(request: NextRequest) {
  if (request.method !== "PUT") {
    return errorResponse(ErrorCodes.INVALID_INPUT, "Method not allowed", undefined, 405)
  }

  const body = await request.json()
  const { currentPassword, newPassword } = validateRequest(changePasswordSchema, body)

  if (isTestMode()) {
    return successResponse(null, "密码已更新（测试模式）")
  }

  const { user, error } = await resolveApiUser(request)
  if (error || !user) return error!

  const dbUser = await findUserById(user.id)
  if (!dbUser) {
    return errorResponse(ErrorCodes.NOT_FOUND, "User not found", undefined, 404)
  }

  if (!verifyPassword(currentPassword, dbUser.password_hash)) {
    return errorResponse(ErrorCodes.UNAUTHORIZED, "当前密码不正确", undefined, 401)
  }

  await updateUserPassword(user.id, newPassword)
  return successResponse(null, "密码已更新")
}

export const PUT = withErrorHandling(handler)
