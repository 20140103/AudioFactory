/**
 * POST /api/auth/login
 */

import { NextRequest } from "next/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { validateRequest, loginSchema } from "@/lib/api/validation"
import { withErrorHandling } from "@/lib/api/errors"
import { findUserByEmail } from "@/lib/db/users"
import { verifyPassword } from "@/lib/auth/password"
import { setSessionCookie } from "@/lib/auth/cookies"

async function handler(request: NextRequest) {
  const body = await request.json()
  const { email, password, rememberMe } = validateRequest(loginSchema, body)

  const user = await findUserByEmail(email)
  if (!user || !verifyPassword(password, user.password_hash)) {
    return errorResponse(
      ErrorCodes.INVALID_CREDENTIALS,
      "Invalid email or password",
      undefined,
      401
    )
  }

  const response = successResponse(
    {
      user: { id: user.id, email: user.email },
    },
    "Login successful"
  )

  return setSessionCookie(response, user.id, user.email, rememberMe ?? false)
}

export const POST = withErrorHandling(handler)
