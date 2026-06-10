/**
 * GET /api/audio/list
 * List audio files for the authenticated user
 */

import { NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { validateQuery, paginationSchema, searchQuerySchema } from "@/lib/api/validation"
import { withErrorHandling } from "@/lib/api/errors"
import { ApiErrors } from "@/lib/api/errors"
import { isTestMode, getMockAudioFiles } from "@/lib/api/test-mode"

async function handler(request: NextRequest) {
  if (request.method !== "GET") {
    return errorResponse(ErrorCodes.INVALID_INPUT, "Method not allowed", undefined, 405)
  }

  // Test mode: return mock data
  if (isTestMode()) {
    const { searchParams } = new URL(request.url)
    const pagination = validateQuery(paginationSchema, Object.fromEntries(searchParams))
    const search = validateQuery(searchQuerySchema, Object.fromEntries(searchParams))

    let mockFiles = getMockAudioFiles()

    // Apply filters
    if (search.groupId) {
      mockFiles = mockFiles.filter((f) => f.group_id === search.groupId)
    } else if (search.groupId === null) {
      mockFiles = mockFiles.filter((f) => !f.group_id)
    }

    if (search.languageCode) {
      mockFiles = mockFiles.filter((f) => f.language_code === search.languageCode)
    }

    if (search.voiceId) {
      mockFiles = mockFiles.filter((f) => f.voice_id === search.voiceId)
    }

    // Apply text search
    if (search.q) {
      const query = search.q.toLowerCase()
      mockFiles = mockFiles.filter(
        (f) =>
          f.title?.toLowerCase().includes(query) ||
          f.source_text?.toLowerCase().includes(query)
      )
    }

    // Apply pagination
    const from = (pagination.page - 1) * pagination.limit
    const to = from + pagination.limit - 1
    const paginatedFiles = mockFiles.slice(from, to + 1)

    return successResponse({
      files: paginatedFiles,
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        total: mockFiles.length,
        totalPages: Math.ceil(mockFiles.length / pagination.limit),
      },
    })
  }

  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return errorResponse(ErrorCodes.UNAUTHORIZED, "Authentication required", undefined, 401)
  }

  // Parse query parameters
  const { searchParams } = new URL(request.url)
  const pagination = validateQuery(paginationSchema, Object.fromEntries(searchParams))
  const search = validateQuery(searchQuerySchema, Object.fromEntries(searchParams))

  // Build query
  let query = supabase
    .from("audio_files")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  // Apply filters
  if (search.groupId) {
    query = query.eq("group_id", search.groupId)
  } else if (search.groupId === null) {
    // Explicitly filter for files without group
    query = query.is("group_id", null)
  }

  if (search.languageCode) {
    query = query.eq("language_code", search.languageCode)
  }

  if (search.voiceId) {
    query = query.eq("voice_id", search.voiceId)
  }

  if (search.dateFrom) {
    query = query.gte("created_at", search.dateFrom)
  }

  if (search.dateTo) {
    query = query.lte("created_at", search.dateTo)
  }

  // Apply pagination
  const from = (pagination.page - 1) * pagination.limit
  const to = from + pagination.limit - 1
  query = query.range(from, to)

  // Execute query
  const { data: files, error } = await query

  if (error) {
    return errorResponse(
      ErrorCodes.DATABASE_ERROR,
      "Failed to fetch audio files",
      { message: error.message },
      500
    )
  }

  // If search query is provided, filter in memory (for text search)
  let filteredFiles = files || []
  if (search.q) {
    const searchLower = search.q.toLowerCase()
    filteredFiles = filteredFiles.filter(
      (file) =>
        file.title?.toLowerCase().includes(searchLower) ||
        file.source_text?.toLowerCase().includes(searchLower)
    )
  }

  // Get total count for pagination
  const { count } = await supabase
    .from("audio_files")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)

  return successResponse({
    files: filteredFiles,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total: count || 0,
      totalPages: Math.ceil((count || 0) / pagination.limit),
    },
  })
}

export const GET = withErrorHandling(handler)
