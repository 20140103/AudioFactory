/**
 * POST /api/audio/batch-download — download multiple audio files as ZIP
 */

import { NextRequest, NextResponse } from "next/server"
import { errorResponse, ErrorCodes } from "@/lib/api/response"
import { validateRequest, batchDownloadAudioSchema } from "@/lib/api/validation"
import { withErrorHandling } from "@/lib/api/errors"
import { resolveApiUser } from "@/lib/api/auth"
import { getAudioFilesContentByIds } from "@/lib/db/audio-files"
import { createAudioZip } from "@/lib/audio/create-zip"

async function handler(request: NextRequest) {
  const { user, error } = await resolveApiUser(request)
  if (error || !user) return error!

  const body = await request.json()
  const { ids } = validateRequest(batchDownloadAudioSchema, body)

  const files = await getAudioFilesContentByIds(ids, user.id)
  if (files.length === 0) {
    return errorResponse(ErrorCodes.NOT_FOUND, "未找到可下载的音频文件", undefined, 404)
  }

  const zipBytes = createAudioZip(files)
  const filename = `audiofactory-${new Date().toISOString().slice(0, 10)}.zip`

  return new NextResponse(Buffer.from(zipBytes), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  })
}

export const POST = withErrorHandling(handler)
