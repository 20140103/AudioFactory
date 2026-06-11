/**
 * POST /api/audio/batch-delete — delete multiple audio files
 */

import { NextRequest } from "next/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { validateRequest, batchDeleteAudioSchema } from "@/lib/api/validation"
import { withErrorHandling } from "@/lib/api/errors"
import { resolveApiUser } from "@/lib/api/auth"
import { deleteAudioFiles } from "@/lib/db/audio-files"

async function handler(request: NextRequest) {
  const { user, error } = await resolveApiUser(request)
  if (error || !user) return error!

  const body = await request.json()
  const { ids } = validateRequest(batchDeleteAudioSchema, body)

  const deleted = await deleteAudioFiles(ids, user.id)
  if (deleted === 0) {
    return errorResponse(ErrorCodes.NOT_FOUND, "未找到可删除的音频文件", undefined, 404)
  }

  return successResponse({ deleted }, `已删除 ${deleted} 个音频文件`)
}

export const POST = withErrorHandling(handler)
