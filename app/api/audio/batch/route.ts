/**
 * POST /api/audio/batch
 * Batch generate audio files
 */

import { NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { validateRequest, batchGenerateAudioSchema } from "@/lib/api/validation"
import { withErrorHandling } from "@/lib/api/errors"
import { ApiErrors } from "@/lib/api/errors"

async function handler(request: NextRequest) {
  if (request.method !== "POST") {
    return errorResponse(ErrorCodes.INVALID_INPUT, "Method not allowed", undefined, 405)
  }

  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return errorResponse(ErrorCodes.UNAUTHORIZED, "Authentication required", undefined, 401)
  }

  const body = await request.json()
  const { texts, languageCode, voiceId, style, speed, groupId } = validateRequest(
    batchGenerateAudioSchema,
    body
  )

  // Check quota (simplified - should check user profile quota)
  // TODO: Implement proper quota checking

  // Create batch job record
  const batchId = crypto.randomUUID()
  const batchJobs = texts.map((text, index) => ({
    id: crypto.randomUUID(),
    batch_id: batchId,
    user_id: user.id,
    text,
    language_code: languageCode,
    voice_id: voiceId,
    style: style || null,
    speed: speed || 1.0,
    status: "pending" as const,
    order: index,
    created_at: new Date().toISOString(),
  }))

  // For now, return the batch job IDs
  // In a real implementation, this would trigger async processing
  // and return immediately with job IDs for polling

  return successResponse(
    {
      batchId,
      jobs: batchJobs.map((job) => ({
        id: job.id,
        text: job.text,
        status: job.status,
        order: job.order,
      })),
      total: texts.length,
    },
    "Batch generation started"
  )
}

export const POST = withErrorHandling(handler)
