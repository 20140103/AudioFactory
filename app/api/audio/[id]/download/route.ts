/**
 * GET /api/audio/[id]/download
 */

import { NextRequest, NextResponse } from "next/server"
import { errorResponse, ErrorCodes } from "@/lib/api/response"
import { withErrorHandling } from "@/lib/api/errors"
import { isTestMode, getMockAudioUrl } from "@/lib/api/test-mode"
import { getSessionUserFromRequest } from "@/lib/auth/server"
import { getAudioContentBase64 } from "@/lib/db/audio-files"
import { decodeAudioBase64, mimeForFormat } from "@/lib/audio/base64"

async function handler(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  if (isTestMode()) {
    const dataUrl = getMockAudioUrl(id)
    const base64 = dataUrl.split(",")[1]
    if (!base64) {
      return errorResponse(ErrorCodes.NOT_FOUND, "Audio file not found", undefined, 404)
    }
    const bytes = decodeAudioBase64(base64)
    return new NextResponse(Buffer.from(bytes), {
      headers: {
        "Content-Type": "audio/wav",
        "Content-Disposition": "inline",
        "Cache-Control": "private, max-age=3600",
      },
    })
  }

  const user = await getSessionUserFromRequest(request)
  const content = await getAudioContentBase64(id, user?.id ?? null)

  if (!content) {
    return errorResponse(ErrorCodes.NOT_FOUND, "Audio file not found", undefined, 404)
  }

  const bytes = decodeAudioBase64(content.content_base64)
  const filename = `audio-${id}.${content.format ?? "mp3"}`
  const forceDownload = request.nextUrl.searchParams.get("download") === "1"

  return new NextResponse(Buffer.from(bytes), {
    headers: {
      "Content-Type": mimeForFormat(content.format),
      "Content-Disposition": forceDownload
        ? `attachment; filename="${filename}"`
        : `inline; filename="${filename}"`,
      "Cache-Control": "private, max-age=3600",
    },
  })
}

export const GET = withErrorHandling(handler)
