/**
 * GET /api/audio/[id] - Get audio file details
 * DELETE /api/audio/[id] - Delete audio file
 * PATCH /api/audio/[id] - Update audio file (rename)
 */

import { NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { validateRequest } from "@/lib/api/validation"
import { withErrorHandling } from "@/lib/api/errors"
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
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return errorResponse(ErrorCodes.UNAUTHORIZED, "Authentication required", undefined, 401)
  }

  const { data: file, error } = await supabase
    .from("audio_files")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (error) {
    if (error.code === "PGRST116") {
      return errorResponse(ErrorCodes.NOT_FOUND, "Audio file not found", undefined, 404)
    }
    return errorResponse(
      ErrorCodes.DATABASE_ERROR,
      "Failed to fetch audio file",
      { message: error.message },
      500
    )
  }

  return successResponse(file)
}

async function deleteHandler(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return errorResponse(ErrorCodes.UNAUTHORIZED, "Authentication required", undefined, 401)
  }

  // First, get the file to check ownership and get storage path
  const { data: file, error: fetchError } = await supabase
    .from("audio_files")
    .select("storage_path")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (fetchError || !file) {
    return errorResponse(ErrorCodes.NOT_FOUND, "Audio file not found", undefined, 404)
  }

  // Delete from storage if path exists
  if (file.storage_path) {
    const { error: storageError } = await supabase.storage
      .from("audio-files")
      .remove([file.storage_path])

    if (storageError) {
      console.error("Failed to delete file from storage:", storageError)
      // Continue with database deletion even if storage deletion fails
    }
  }

  // Delete from database
  const { error } = await supabase
    .from("audio_files")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)

  if (error) {
    return errorResponse(
      ErrorCodes.DATABASE_ERROR,
      "Failed to delete audio file",
      { message: error.message },
      500
    )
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

  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return errorResponse(ErrorCodes.UNAUTHORIZED, "Authentication required", undefined, 401)
  }

  // Check if file exists and belongs to user
  const { data: existingFile, error: fetchError } = await supabase
    .from("audio_files")
    .select("id")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (fetchError || !existingFile) {
    return errorResponse(ErrorCodes.NOT_FOUND, "Audio file not found", undefined, 404)
  }

  // Update file
  const { data: updatedFile, error } = await supabase
    .from("audio_files")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", user.id)
    .select()
    .single()

  if (error) {
    return errorResponse(
      ErrorCodes.DATABASE_ERROR,
      "Failed to update audio file",
      { message: error.message },
      500
    )
  }

  return successResponse(updatedFile, "Audio file updated successfully")
}

export const GET = withErrorHandling(getHandler)
export const DELETE = withErrorHandling(deleteHandler)
export const PATCH = withErrorHandling(patchHandler)
