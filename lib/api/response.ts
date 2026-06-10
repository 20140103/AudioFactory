/**
 * API Response Utilities
 * Standardized response formats for all API routes
 */

import { NextResponse } from 'next/server'

/**
 * Success response format
 */
export interface SuccessResponse<T = any> {
  status: 'success'
  data: T
  message?: string
}

/**
 * Error response format
 */
export interface ErrorResponse {
  status: 'error'
  error: {
    code: string
    message: string
    details?: any
  }
}

export type ApiResponse<T = any> = SuccessResponse<T> | ErrorResponse

/**
 * Create a success response
 */
export function successResponse<T>(
  data: T,
  message?: string,
  statusCode: number = 200
): NextResponse<SuccessResponse<T>> {
  return NextResponse.json(
    {
      status: 'success',
      data,
      ...(message && { message }),
    },
    { status: statusCode }
  )
}

/**
 * Create an error response
 */
export function errorResponse(
  code: string,
  message: string,
  details?: any,
  statusCode: number = 400
): NextResponse<ErrorResponse> {
  return NextResponse.json(
    {
      status: 'error',
      error: {
        code,
        message,
        ...(details && { details }),
      },
    },
    { status: statusCode }
  )
}

/**
 * Common error codes
 */
export const ErrorCodes = {
  // Validation errors (400)
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_INPUT: 'INVALID_INPUT',
  MISSING_REQUIRED_FIELD: 'MISSING_REQUIRED_FIELD',

  // Authentication errors (401)
  UNAUTHORIZED: 'UNAUTHORIZED',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  SESSION_EXPIRED: 'SESSION_EXPIRED',

  // Authorization errors (403)
  FORBIDDEN: 'FORBIDDEN',
  INSUFFICIENT_PERMISSIONS: 'INSUFFICIENT_PERMISSIONS',

  // Not found errors (404)
  NOT_FOUND: 'NOT_FOUND',
  RESOURCE_NOT_FOUND: 'RESOURCE_NOT_FOUND',

  // Rate limiting (429)
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',

  // Quota errors
  QUOTA_EXHAUSTED: 'QUOTA_EXHAUSTED',
  QUOTA_LIMIT_REACHED: 'QUOTA_LIMIT_REACHED',

  // TTS errors
  TTS_PROVIDER_ERROR: 'TTS_PROVIDER_ERROR',
  TTS_GENERATION_FAILED: 'TTS_GENERATION_FAILED',
  TTS_TIMEOUT: 'TTS_TIMEOUT',

  // Storage errors
  STORAGE_ERROR: 'STORAGE_ERROR',
  FILE_UPLOAD_FAILED: 'FILE_UPLOAD_FAILED',

  // Database errors
  DATABASE_ERROR: 'DATABASE_ERROR',
  DATABASE_CONNECTION_ERROR: 'DATABASE_CONNECTION_ERROR',

  // Network errors
  NETWORK_ERROR: 'NETWORK_ERROR',
  NETWORK_TIMEOUT: 'NETWORK_TIMEOUT',

  // Server errors (500)
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
} as const

/**
 * Get HTTP status code for error code
 */
export function getStatusCodeForError(errorCode: string): number {
  if (errorCode.startsWith('VALIDATION_') || errorCode.startsWith('INVALID_') || errorCode.startsWith('MISSING_')) {
    return 400
  }
  if (errorCode.startsWith('UNAUTHORIZED') || errorCode.startsWith('INVALID_CREDENTIALS') || errorCode.startsWith('SESSION_')) {
    return 401
  }
  if (errorCode.startsWith('FORBIDDEN') || errorCode.startsWith('INSUFFICIENT_')) {
    return 403
  }
  if (errorCode.startsWith('NOT_FOUND') || errorCode.startsWith('RESOURCE_')) {
    return 404
  }
  if (errorCode.startsWith('RATE_LIMIT_')) {
    return 429
  }
  if (errorCode.startsWith('SERVICE_UNAVAILABLE')) {
    return 503
  }
  return 500
}
