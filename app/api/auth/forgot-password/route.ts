/**
 * POST /api/auth/forgot-password
 */

import { NextRequest } from "next/server"
import { successResponse } from "@/lib/api/response"
import { validateRequest, forgotPasswordSchema } from "@/lib/api/validation"
import { withErrorHandling } from "@/lib/api/errors"
import { createPasswordResetToken, findUserByEmail } from "@/lib/db/users"

async function handler(request: NextRequest) {
  const body = await request.json()
  const { email } = validateRequest(forgotPasswordSchema, body)

  const user = await findUserByEmail(email)
  if (user) {
    const token = crypto.randomUUID() + crypto.randomUUID()
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000)
    await createPasswordResetToken(user.id, token, expiresAt)

    const origin = request.headers.get("origin") || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
    const resetUrl = `${origin}/reset-password?token=${token}`

    if (process.env.NODE_ENV !== "production") {
      console.info("[dev] Password reset link:", resetUrl)
    }
    // Production: integrate email provider (Resend, Cloudflare Email Workers, etc.)
  }

  return successResponse(null, "If an account exists, a password reset email has been sent")
}

export const POST = withErrorHandling(handler)
