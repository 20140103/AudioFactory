/**
 * API Validation Utilities
 * Zod schemas and validation helpers for API requests
 */

import { z } from 'zod'
import { ApiError, ApiErrors } from './errors'

/**
 * Audio generation request schema
 */
export const generateAudioSchema = z.object({
  text: z.string().min(1, 'Text is required').max(5000, 'Text cannot exceed 5000 characters'),
  languageCode: z.string().min(1, 'Language code is required'),
  voiceId: z.string().min(1, 'Voice ID is required'),
  style: z.string().optional(),
  speed: z.number().min(0.5, 'Speed must be at least 0.5').max(2.0, 'Speed cannot exceed 2.0').optional().default(1.0),
})

export type GenerateAudioRequest = z.infer<typeof generateAudioSchema>

/**
 * Batch generation request schema
 */
export const batchGenerateAudioSchema = z.object({
  texts: z.array(z.string().min(1).max(5000)).min(1, 'At least one text is required'),
  languageCode: z.string().min(1, 'Language code is required'),
  voiceId: z.string().min(1, 'Voice ID is required'),
  style: z.string().optional(),
  speed: z.number().min(0.5).max(2.0).optional().default(1.0),
  groupId: z.string().uuid().optional(),
})

export type BatchGenerateAudioRequest = z.infer<typeof batchGenerateAudioSchema>

/**
 * Registration request schema
 */
export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export type RegisterRequest = z.infer<typeof registerSchema>

/**
 * Login request schema
 */
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional().default(false),
})

export type LoginRequest = z.infer<typeof loginSchema>

/**
 * Password reset request schema
 */
export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
})

export type ForgotPasswordRequest = z.infer<typeof forgotPasswordSchema>

/**
 * Reset password schema
 */
export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export type ResetPasswordRequest = z.infer<typeof resetPasswordSchema>

/**
 * Validate request body against schema
 */
export function validateRequest<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): T {
  try {
    return schema.parse(data)
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw ApiErrors.validationError('Validation failed', error)
    }
    throw error
  }
}

/**
 * Validate query parameters
 */
export function validateQuery<T>(
  schema: z.ZodSchema<T>,
  query: Record<string, string | string[] | undefined>
): T {
  // Convert query params to object, handling arrays
  const data: Record<string, any> = {}
  for (const [key, value] of Object.entries(query)) {
    if (Array.isArray(value)) {
      data[key] = value.length === 1 ? value[0] : value
    } else {
      data[key] = value
    }
  }

  try {
    return schema.parse(data)
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw ApiErrors.validationError('Query validation failed', error)
    }
    throw error
  }
}

/**
 * Pagination schema
 */
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export type PaginationParams = z.infer<typeof paginationSchema>

/**
 * Search query schema
 */
export const searchQuerySchema = z.object({
  q: z.string().optional(),
  languageCode: z.string().optional(),
  voiceId: z.string().optional(),
  groupId: z.string().uuid().optional(),
  dateFrom: z.string().datetime().optional(),
  dateTo: z.string().datetime().optional(),
})

export type SearchQueryParams = z.infer<typeof searchQuerySchema>
