# Story 0.4: 核心 API 基础设施

Status: done

## Story

As a developer,
I want to set up core API infrastructure with unified error handling and response formats,
So that all API routes follow consistent patterns and provide good developer experience.

## Acceptance Criteria

✅ **Given** Next.js App Router is configured
**When** I create the API route structure
**Then** Routes are organized by feature modules (e.g., /api/audio/, /api/auth/)
**And** Route handlers follow RESTful conventions
**And** TypeScript types are defined for requests and responses

✅ **Given** API route structure exists
**When** I implement unified response utilities
**Then** Success response format is standardized: `{ status: 'success', data: {...}, message?: string }`
**And** Error response format is standardized: `{ status: 'error', error: { code: string, message: string }, details?: any }`
**And** HTTP status codes are used correctly (200, 400, 401, 403, 404, 500)

✅ **Given** Response utilities exist
**When** I implement error handling middleware
**Then** Errors are caught and formatted consistently
**And** Error logging is implemented (structured logging with request ID, user ID, timestamp)
**And** Client errors (400-499) provide actionable messages
**And** Server errors (500-599) log details but don't expose internals

✅ **Given** Error handling is implemented
**When** I create input validation utilities
**Then** Zod schemas are used for request validation
**And** Validation errors are returned in standardized format
**And** Type-safe validation is enforced

## Tasks / Subtasks

- [x] Task 1: Create API directory structure
  - [x] Create `lib/api/` directory for utilities
  - [x] Create `app/api/audio/` directory for audio routes

- [x] Task 2: Implement unified response utilities
  - [x] Create `lib/api/response.ts` with response helpers
  - [x] Define `SuccessResponse` and `ErrorResponse` types
  - [x] Implement `successResponse()` and `errorResponse()` functions
  - [x] Define common error codes
  - [x] Implement status code mapping

- [x] Task 3: Implement error handling
  - [x] Create `lib/api/errors.ts` with error handling utilities
  - [x] Create `ApiError` class for custom errors
  - [x] Implement `handleApiError()` function
  - [x] Implement `withErrorHandling()` wrapper for route handlers
  - [x] Add structured error logging

- [x] Task 4: Implement input validation
  - [x] Create `lib/api/validation.ts` with Zod schemas
  - [x] Define `generateAudioSchema` for audio generation requests
  - [x] Define `batchGenerateAudioSchema` for batch generation
  - [x] Define `paginationSchema` and `searchQuerySchema`
  - [x] Implement `validateRequest()` and `validateQuery()` helpers

- [x] Task 5: Create module exports
  - [x] Create `lib/api/index.ts` for unified exports

## Implementation Details

### Response Format

**Success Response:**
```typescript
{
  status: 'success',
  data: T,
  message?: string
}
```

**Error Response:**
```typescript
{
  status: 'error',
  error: {
    code: string,
    message: string,
    details?: any
  }
}
```

### Error Codes

**Categories:**
- Validation errors (400): `VALIDATION_ERROR`, `INVALID_INPUT`, `MISSING_REQUIRED_FIELD`
- Authentication errors (401): `UNAUTHORIZED`, `INVALID_CREDENTIALS`, `SESSION_EXPIRED`
- Authorization errors (403): `FORBIDDEN`, `INSUFFICIENT_PERMISSIONS`
- Not found errors (404): `NOT_FOUND`, `RESOURCE_NOT_FOUND`
- Rate limiting (429): `RATE_LIMIT_EXCEEDED`
- Quota errors: `QUOTA_EXHAUSTED`, `QUOTA_LIMIT_REACHED`
- TTS errors: `TTS_PROVIDER_ERROR`, `TTS_GENERATION_FAILED`, `TTS_TIMEOUT`
- Server errors (500): `INTERNAL_SERVER_ERROR`, `SERVICE_UNAVAILABLE`

### Validation Schemas

**Audio Generation:**
- `text`: string, 1-5000 characters
- `languageCode`: string, required
- `voiceId`: string, required
- `style`: string, optional
- `speed`: number, 0.5-2.0, default 1.0

**Batch Generation:**
- `texts`: array of strings, min 1 item
- Shared parameters: `languageCode`, `voiceId`, `style`, `speed`
- Optional: `groupId` (UUID)

**Pagination:**
- `page`: number, min 1, default 1
- `limit`: number, 1-100, default 20

**Search:**
- `q`: string, optional (full-text search)
- `languageCode`: string, optional
- `voiceId`: string, optional
- `groupId`: UUID, optional
- `dateFrom`, `dateTo`: datetime, optional

### Error Handling

**Features:**
- Automatic error catching in route handlers
- Structured error logging with context
- Proper HTTP status code mapping
- Development vs production error messages
- Support for Zod validation errors
- Support for TTS provider errors
- Custom `ApiError` class for application errors

## Files Created

- `lib/api/response.ts` - Response format utilities
- `lib/api/errors.ts` - Error handling utilities
- `lib/api/validation.ts` - Input validation schemas
- `lib/api/index.ts` - Module exports

## Dev Agent Record

**Implementation Date:** 2025-12-18

**Key Decisions:**
1. Standardized response format for consistency
2. Used Zod for type-safe validation
3. Implemented comprehensive error handling with proper logging
4. Created reusable error codes for better error categorization
5. Separated concerns: response, errors, validation

**Error Handling Strategy:**
- Client errors (400-499): Provide actionable error messages
- Server errors (500+): Log details, don't expose internals in production
- Development mode: Show full error details for debugging

**Build Status:** ✅ PASSED
**TypeScript:** ✅ PASSED
**ESLint:** ✅ PASSED

**Next Steps:**
- Story 1.5: Audio Generation API Integration (use these utilities)
