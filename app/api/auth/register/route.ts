/**
 * POST /api/auth/register
 */

import { NextRequest } from "next/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { validateRequest, registerSchema } from "@/lib/api/validation"
import { withErrorHandling } from "@/lib/api/errors"
import { createUser, findUserByEmail } from "@/lib/db/users"
import { setSessionCookie } from "@/lib/auth/cookies"

async function handler(request: NextRequest) {
  const body = await request.json()
  const { email, password } = validateRequest(registerSchema, body)

  const existing = await findUserByEmail(email)
  if (existing) {
    return errorResponse(
      ErrorCodes.VALIDATION_ERROR,
      "Email already registered",
      { field: "email" },
      400
    )
  }

  const user = await createUser(email, password)
  const response = successResponse(
    { user: { id: user.id, email: user.email } },
    "Registration successful",
    201
  )

  return setSessionCookie(response, user.id, user.email)
}

export const POST = withErrorHandling(handler)
