/**
 * GET /api/audio/[id]/download
 * Download audio file (generates signed URL)
 */

import { NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { withErrorHandling } from "@/lib/api/errors"
import { isTestMode, getMockAudioUrl } from "@/lib/api/test-mode"

async function handler(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  // Test mode: return mock audio data URL
  if (isTestMode()) {
    const mockUrl = getMockAudioUrl(id)
    // Return a simple audio data URL for testing
    return Response.redirect(mockUrl)
  }

  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return errorResponse(ErrorCodes.UNAUTHORIZED, "Authentication required", undefined, 401)
  }

  // Get file info
  const { data: file, error: fetchError } = await supabase
    .from("audio_files")
    .select("storage_path")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (fetchError || !file) {
    return errorResponse(ErrorCodes.NOT_FOUND, "Audio file not found", undefined, 404)
  }

  if (!file.storage_path) {
    return errorResponse(
      ErrorCodes.STORAGE_ERROR,
      "File storage path not found",
      undefined,
      404
    )
  }

  // Generate signed URL (valid for 1 hour)
  const { data: signedUrlData, error: urlError } = await supabase.storage
    .from("audio-files")
    .createSignedUrl(file.storage_path, 3600) // 1 hour expiry

  if (urlError || !signedUrlData) {
    return errorResponse(
      ErrorCodes.STORAGE_ERROR,
      "Failed to generate download URL",
      { message: urlError?.message },
      500
    )
  }

  // Redirect to signed URL
  return Response.redirect(signedUrlData.signedUrl)
}

export const GET = withErrorHandling(handler)
