/**
 * GET /api/audio/list
 */

import { NextRequest } from "next/server"
import { successResponse, errorResponse, ErrorCodes } from "@/lib/api/response"
import { validateQuery, paginationSchema, searchQuerySchema } from "@/lib/api/validation"
import { withErrorHandling } from "@/lib/api/errors"
import { isTestMode, getMockAudioFiles } from "@/lib/api/test-mode"
import { resolveApiUser } from "@/lib/api/auth"
import { listAudioFiles } from "@/lib/db/audio-files"

async function handler(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const pagination = validateQuery(paginationSchema, Object.fromEntries(searchParams))
  const search = validateQuery(searchQuerySchema, Object.fromEntries(searchParams))
  const page = pagination.page ?? 1
  const limit = pagination.limit ?? 20

  if (isTestMode()) {
    let mockFiles = getMockAudioFiles()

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
    if (search.q) {
      const query = search.q.toLowerCase()
      mockFiles = mockFiles.filter(
        (f) =>
          f.title?.toLowerCase().includes(query) ||
          f.source_text?.toLowerCase().includes(query)
      )
    }

    const from = (page - 1) * limit
    const paginatedFiles = mockFiles.slice(from, from + limit)

    return successResponse({
      files: paginatedFiles,
      pagination: {
        page,
        limit,
        total: mockFiles.length,
        totalPages: Math.ceil(mockFiles.length / limit),
      },
    })
  }

  const { user, error } = await resolveApiUser(request)
  if (error || !user) return error!

  const { files, total } = await listAudioFiles({
    userId: user.id,
    groupId: search.groupId,
    languageCode: search.languageCode,
    voiceId: search.voiceId,
    dateFrom: search.dateFrom,
    dateTo: search.dateTo,
    page,
    limit,
  })

  let filteredFiles = files
  if (search.q) {
    const searchLower = search.q.toLowerCase()
    filteredFiles = files.filter(
      (file) =>
        file.title?.toLowerCase().includes(searchLower) ||
        file.source_text?.toLowerCase().includes(searchLower)
    )
  }

  return successResponse({
    files: filteredFiles,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  })
}

export const GET = withErrorHandling(handler)
