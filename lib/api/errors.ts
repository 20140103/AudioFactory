/**
 * API Error Handling Utilities
 * Centralized error handling and logging
 */

import { NextResponse } from 'next/server'
import { errorResponse, getStatusCodeForError, ErrorCodes } from './response'
import { TTSProviderError } from '@/lib/integrations/tts/types'

/**
 * API Error class
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 400,
    public details?: any
  ) {
    super(message)
    this.name = 'ApiError'
    Object.setPrototypeOf(this, ApiError.prototype)
  }
}

/**
 * Handle errors in API routes
 * Catches errors and returns standardized error responses
 */
export function handleApiError(error: unknown): NextResponse {
  // Log error for monitoring
  console.error('[API Error]', {
    error: error instanceof Error ? error.message : String(error),
    stack: error instanceof Error ? error.stack : undefined,
    timestamp: new Date().toISOString(),
  })

  // Handle known error types
  if (error instanceof ApiError) {
    return errorResponse(error.code, error.message, error.details, error.statusCode)
  }

  if (error instanceof TTSProviderError) {
    return errorResponse(
      ErrorCodes.TTS_PROVIDER_ERROR,
      `TTS provider error: ${error.message}`,
      { provider: error.provider, code: error.code },
      getStatusCodeForError(ErrorCodes.TTS_PROVIDER_ERROR)
    )
  }

  // Zod validation errors
  if (error && typeof error === 'object' && 'issues' in error) {
    const zodError = error as { issues: Array<{ path: (string | number)[]; message: string }> }
    return errorResponse(
      ErrorCodes.VALIDATION_ERROR,
      'Validation failed',
      {
        errors: zodError.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      },
      400
    )
  }

  // Generic error
  if (error instanceof Error) {
    // Don't expose internal error details in production
    const isDevelopment = process.env.NODE_ENV === 'development'
    return errorResponse(
      ErrorCodes.INTERNAL_SERVER_ERROR,
      isDevelopment ? error.message : 'An internal server error occurred',
      isDevelopment ? { stack: error.stack } : undefined,
      500
    )
  }

  // Unknown error
  return errorResponse(
    ErrorCodes.INTERNAL_SERVER_ERROR,
    'An unexpected error occurred',
    undefined,
    500
  )
}

/**
 * Wrap async route handler with error handling
 */
export function withErrorHandling<T extends any[]>(
  handler: (...args: T) => Promise<NextResponse>
) {
  return async (...args: T): Promise<NextResponse> => {
    try {
      return await handler(...args)
    } catch (error) {
      return handleApiError(error)
    }
  }
}

/**
 * Create common API errors
 */
export const ApiErrors = {
  unauthorized: (message = 'Unauthorized') =>
    new ApiError(message, ErrorCodes.UNAUTHORIZED, 401),

  forbidden: (message = 'Forbidden') =>
    new ApiError(message, ErrorCodes.FORBIDDEN, 403),

  notFound: (message = 'Resource not found') =>
    new ApiError(message, ErrorCodes.NOT_FOUND, 404),

  validationError: (message = 'Validation failed', details?: any) =>
    new ApiError(message, ErrorCodes.VALIDATION_ERROR, 400, details),

  quotaExhausted: (message = 'Quota exhausted') =>
    new ApiError(message, ErrorCodes.QUOTA_EXHAUSTED, 403),

  rateLimitExceeded: (message = 'Rate limit exceeded') =>
    new ApiError(message, ErrorCodes.RATE_LIMIT_EXCEEDED, 429),

  internalError: (message = 'Internal server error') =>
    new ApiError(message, ErrorCodes.INTERNAL_SERVER_ERROR, 500),
}
