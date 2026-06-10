# Story 0.3: TTS 提供商抽象层实现

Status: done

## Story

As a developer,
I want to implement a TTS provider abstraction layer using adapter pattern,
So that I can support multiple TTS providers and switch between them without major code changes.

## Acceptance Criteria

✅ **Given** The project structure is ready
**When** I create the TTS provider interface
**Then** Interface defines common methods (generate, validate, getVoices)
**And** Interface is type-safe with TypeScript
**And** Interface supports error handling

✅ **Given** TTS provider interface exists
**When** I implement the first TTS provider adapter (Azure/Google/Baidu/iFlytek)
**Then** Adapter implements the interface completely
**And** Adapter handles API authentication
**And** Adapter includes timeout handling (max 30 seconds)
**And** Adapter includes retry logic (max 3 retries, exponential backoff)

✅ **Given** TTS provider adapter is implemented
**When** I create the provider factory/registry
**Then** Factory can instantiate providers by name
**And** Factory supports configuration via environment variables
**And** Factory handles provider selection logic

✅ **Given** TTS abstraction layer is complete
**When** I test the implementation
**Then** Provider can be switched via configuration
**And** All providers follow the same interface contract
**And** Error handling is consistent across providers

## Tasks / Subtasks

- [x] Task 1: Create TTS provider interface
  - [x] Define `ITTSProvider` interface in `lib/integrations/tts/provider.interface.ts`
  - [x] Define common methods: `generate`, `validateParams`, `getVoices`, `testConnection`
  - [x] Create type definitions in `lib/integrations/tts/types.ts`

- [x] Task 2: Implement Azure TTS provider adapter
  - [x] Create `AzureTTSProvider` class in `lib/integrations/tts/providers/azure.ts`
  - [x] Implement all interface methods
  - [x] Add API authentication (access token management)
  - [x] Implement timeout handling (30 seconds default)
  - [x] Implement retry logic (3 retries, exponential backoff)
  - [x] Build SSML for Azure TTS API

- [x] Task 3: Implement Mock TTS provider
  - [x] Create `MockTTSProvider` class for development/testing
  - [x] Generate minimal WAV file (silent audio) for testing
  - [x] Implement all interface methods

- [x] Task 4: Create provider factory
  - [x] Create `TTSProviderFactory` class in `lib/integrations/tts/factory.ts`
  - [x] Implement provider instantiation by name
  - [x] Support environment variable configuration
  - [x] Implement fallback to mock provider if not configured
  - [x] Create singleton `getDefaultTTSProvider()` function

- [x] Task 5: Export and organize module
  - [x] Create `lib/integrations/tts/index.ts` for exports
  - [x] Ensure all types and classes are properly exported

## Implementation Details

### TTS Provider Interface

**Interface Methods:**
- `isConfigured()` - Check if provider is ready
- `validateParams(params)` - Validate generation parameters
- `getVoices(languageCode?)` - Get available voices
- `generate(params)` - Generate audio from text
- `testConnection()` - Test provider connectivity

**Type Definitions:**
- `Voice` - Voice information structure
- `GenerationParams` - Audio generation parameters
- `GenerationResult` - Generated audio result
- `ProviderConfig` - Provider configuration
- `TTSProviderError` - Custom error class

### Azure TTS Provider

**Features:**
- OAuth 2.0 access token management (10-minute expiry)
- SSML generation for voice, style, and speed control
- Automatic retry with exponential backoff
- Timeout handling (30 seconds default)
- Error handling with custom error codes

**Configuration:**
- Environment variables: `AZURE_TTS_API_KEY`, `AZURE_TTS_REGION`
- Optional: `AZURE_TTS_ENDPOINT`, `TTS_TIMEOUT`, `TTS_MAX_RETRIES`

### Mock TTS Provider

**Features:**
- Always available for development
- Generates minimal WAV file (1 second silence)
- Validates parameters same as real providers
- Returns mock voice list

### Provider Factory

**Features:**
- Environment-based provider selection (`TTS_PROVIDER` env var)
- Automatic fallback to mock if not configured
- Singleton pattern for default provider
- Support for multiple providers (extensible)

## Files Created

- `lib/integrations/tts/types.ts` - Type definitions
- `lib/integrations/tts/provider.interface.ts` - Provider interface
- `lib/integrations/tts/providers/azure.ts` - Azure TTS provider
- `lib/integrations/tts/providers/mock.ts` - Mock TTS provider
- `lib/integrations/tts/factory.ts` - Provider factory
- `lib/integrations/tts/index.ts` - Module exports

## Dev Agent Record

**Implementation Date:** 2025-12-18

**Key Decisions:**
1. Used adapter pattern for provider abstraction
2. Implemented Azure as first provider (commonly used, well-documented)
3. Created mock provider for development without API keys
4. Used environment variables for configuration
5. Implemented retry logic and timeout handling for reliability

**Error Handling:**
- Custom `TTSProviderError` class with error codes
- Consistent error handling across all providers
- Proper error propagation and logging

**Build Status:** ✅ PASSED
**TypeScript:** ✅ PASSED
**ESLint:** ✅ PASSED

**Next Steps:**
- Story 0.4: Core API Infrastructure
- Story 1.5: Audio Generation API Integration
