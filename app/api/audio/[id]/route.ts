/**
 * GET /api/audio/[id] - Get audio file details
 * DELETE /api/audio/[id] - Delete audio file
 * PATCH /api/audio/[id] - Update audio file (rename)
 */

import { NextRequest } from "next/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { validateRequest } from "@/lib/api/validation"
import { withErrorHandling } from "@/lib/api/errors"
import { resolveApiUser } from "@/lib/api/auth"
import { deleteAudioFile, getAudioFileById, updateAudioFile } from "@/lib/db/audio-files"
import { z } from "zod"

const updateAudioFileSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title cannot exceed 200 characters").optional(),
  groupId: z.string().uuid().nullable().optional(),
})

async function getHandler(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { user, error } = await resolveApiUser(request)
  if (error || !user) return error!

  const file = await getAudioFileById(id, user.id)
  if (!file) {
    return errorResponse(ErrorCodes.NOT_FOUND, "Audio file not found", undefined, 404)
  }

  return successResponse(file)
}

async function deleteHandler(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { user, error } = await resolveApiUser(request)
  if (error || !user) return error!

  const deleted = await deleteAudioFile(id, user.id)
  if (!deleted) {
    return errorResponse(ErrorCodes.NOT_FOUND, "Audio file not found", undefined, 404)
  }

  return successResponse({ id }, "Audio file deleted successfully")
}

async function patchHandler(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()
  const updates = validateRequest(updateAudioFileSchema, body)

  const { user, error } = await resolveApiUser(request)
  if (error || !user) return error!

  const updatedFile = await updateAudioFile(id, user.id, {
    title: updates.title,
    group_id: updates.groupId,
  })

  if (!updatedFile) {
    return errorResponse(ErrorCodes.NOT_FOUND, "Audio file not found", undefined, 404)
  }

  return successResponse(updatedFile, "Audio file updated successfully")
}

export const GET = withErrorHandling(getHandler)
export const DELETE = withErrorHandling(deleteHandler)
export const PATCH = withErrorHandling(patchHandler)
