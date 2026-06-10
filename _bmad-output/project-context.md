---
project_name: 'AudioFactory'
user_name: 'Wjsh'
date: '2025-12-17'
sections_completed: ['technology_stack', 'naming_conventions', 'code_organization', 'api_patterns', 'error_handling', 'testing', 'state_management']
---

# Project Context for AI Agents

_This file contains critical rules and patterns that AI agents must follow when implementing code in this project. Focus on unobvious details that agents might otherwise miss._

---

## Development Strategy

### Frontend-First Development Approach

**Critical Development Rule:** All feature modules must follow a **Frontend-First** development strategy.

**Development Phases:**

1. **Phase 1: Frontend UI Implementation**
   - Implement complete UI components and layouts
   - Create all user interactions and workflows
   - Use mock data or static data for UI demonstration
   - **DO NOT** implement backend API integration at this stage
   - Focus on UI/UX polish and user experience validation

2. **Phase 2: Backend Integration (After UI Confirmation)**
   - Only after frontend UI and interactions are confirmed/approved
   - Implement backend API endpoints
   - Connect frontend to real backend services
   - Replace mock data with actual API calls
   - Implement data persistence and business logic

**Implementation Guidelines:**

- **Frontend Stories:** Create UI components, pages, and interactions without backend dependencies
- **Mock Data:** Use TypeScript interfaces/types and mock data structures that match expected API responses
- **API Contracts:** Define API interfaces/types upfront, but implement backend later
- **State Management:** Use client-side state management (Zustand, React Context) for UI state during frontend phase
- **Validation:** Implement client-side validation only during frontend phase; server-side validation comes in backend phase

**Example Workflow:**

```
Story: User Audio Generation Interface
├── Frontend Phase:
│   ├── Create generation form UI
│   ├── Implement parameter selection components
│   ├── Add preview/playback UI (with mock audio)
│   ├── Create download button (mock download)
│   └── Use mock data for all interactions
│
└── Backend Phase (after UI approval):
    ├── Implement /api/audio/generate endpoint
    ├── Connect form submission to API
    ├── Replace mock audio with real TTS generation
    ├── Implement actual file download
    └── Add error handling and loading states
```

**Benefits:**
- Faster UI/UX iteration and validation
- Clear separation of concerns
- Easier to review and approve UI before backend work
- Reduced rework if UI changes are needed
- Better focus on each phase's objectives

**This strategy applies to ALL feature modules in the project.**

---

## Technology Stack & Versions

**Core Framework:**
- Next.js 15 (App Router) - Use App Router patterns, not Pages Router
- React 18+ - Server Components by default, Client Components when needed
- TypeScript 5.x - Strict mode enabled

**Backend Services:**
- Supabase (PostgreSQL, Auth, Storage) - Latest version
- Use Supabase CLI for migrations: `supabase migration new <name>`

**State Management:**
- Zustand - For complex/frequently updated client state
- React Context - For global, infrequently updated state (auth, quota)
- React Query (@tanstack/react-query) - For server state (lists, details)

**Validation:**
- Zod - For all input validation (API routes, forms)
- Generate types from Supabase: `supabase gen types typescript --local > lib/types/database.ts`
- Use `supabase-to-zod` to generate Zod schemas from database schema

**Deployment:**
- Cloudflare Workers - Use `@opennextjs/cloudflare` adapter
- Deploy via: `npx wrangler deploy`

**Styling:**
- Tailwind CSS - Utility-first CSS framework
- shadcn/ui - Component library (install on demand)

**Rate Limiting:**
- @upstash/ratelimit + Redis - For API rate limiting

**Monitoring:**
- Sentry - Error tracking
- Cloudflare Analytics - Performance monitoring

---

## Critical Implementation Rules

### TypeScript Rules

**ALWAYS:**
- Use strict TypeScript mode
- Define explicit types for all function parameters and return values
- Use `z.infer<typeof schema>` for Zod-generated types
- Generate Supabase types: `supabase gen types typescript --local > lib/types/database.ts`

**NEVER:**
- Use `any` type (use `unknown` if type is truly unknown)
- Skip type definitions for API responses
- Use `@ts-ignore` or `@ts-expect-error` without justification

### Next.js App Router Rules

**ALWAYS:**
- Use Server Components by default (no 'use client' unless needed)
- Use `route.ts` for API routes (e.g., `app/api/audio/generate/route.ts`)
- Use route groups for organization: `(auth)`, `(main)`, `(admin)`
- Place global error boundary at `app/error.tsx`
- Use middleware for authentication and route protection

**NEVER:**
- Mix Pages Router and App Router patterns
- Use `getServerSideProps` or `getStaticProps` (App Router uses different patterns)
- Create API routes in `pages/api/` (use `app/api/` instead)

### Component Rules

**ALWAYS:**
- Use default export for main component: `export default AudioPlayer`
- Use named exports for utilities: `export { formatDate, parseAudio }`
- Co-locate tests: `audio-player.test.tsx` next to `audio-player.tsx`
- Use PascalCase for component names, kebab-case for file names

**File Naming:**
- Components: `audio-player.tsx` (kebab-case)
- Component name: `AudioPlayer` (PascalCase)
- Import: `import AudioPlayer from '@/components/audio/audio-player'`

**NEVER:**
- Mix default and named exports for the same component
- Place tests in separate `tests/` directory (use co-located tests)
- Use inconsistent naming between file and component

### API Route Rules

**ALWAYS:**
- Use unified response format:
  ```typescript
  // Success
  { status: 'success', data: {...}, message?: string }
  
  // Error
  { status: 'error', error: { code: string, message: string, details?: any } }
  ```
- Validate all inputs with Zod schemas
- Use proper HTTP status codes (200, 201, 400, 401, 403, 404, 429, 500, 503)
- Implement rate limiting for generation endpoints
- Wrap async operations in try/catch

**Error Codes:**
- Use format: `{CATEGORY}_{SPECIFIC_ERROR}` (e.g., `QUOTA_EXHAUSTED`, `TTS_PROVIDER_ERROR`)
- Categories: `VALIDATION_*`, `AUTH_*`, `QUOTA_*`, `TTS_*`, `STORAGE_*`, `DATABASE_*`, `NETWORK_*`

**NEVER:**
- Return inconsistent response formats
- Skip input validation
- Expose internal error details to clients
- Use generic error messages without error codes

### Database Rules

**ALWAYS:**
- Use Supabase CLI for migrations: `supabase migration new <description>`
- Migration file naming: `YYYYMMDDHHMMSS_description.sql` (e.g., `20241217100000_create_audio_files.sql`)
- Use snake_case for table and column names: `audio_files`, `user_id`, `created_at`
- Enable RLS (Row Level Security) on all tables
- Use `anon` role for guest access, `authenticated` role for logged-in users

**Table Naming:**
- Plural, lowercase, snake_case: `audio_files`, `user_groups`, `templates`

**Column Naming:**
- Lowercase, snake_case: `user_id`, `created_at`, `audio_file_id`

**NEVER:**
- Create tables without RLS policies
- Use camelCase for database names
- Skip migration files (never modify schema directly in Supabase Dashboard)

### State Management Rules

**ALWAYS:**
- Use React Context for: authentication status, global quota info, theme settings
- Use Zustand for: audio generation progress, batch operation state, UI state (modals, sidebars)
- Use React Query for: audio file lists, group lists, template lists, user profile data
- Use immutable updates (never mutate state directly)

**Zustand Store Naming:**
- Format: `use{Feature}Store` (e.g., `useAudioStore`, `useUserStore`)

**React Query Keys:**
- Use array format: `['audio', id]`, `['users', 'list', { page }]`

**NEVER:**
- Mutate state directly (always create new objects/arrays)
- Mix state management approaches for the same data
- Store server state in Zustand (use React Query)

### Authentication Rules

**ALWAYS:**
- Use `NEXT_PUBLIC_SUPABASE_ANON_KEY` for guest/unauthenticated access
- Use Supabase service role key (server-side only) for admin operations
- Check authentication in middleware for route protection
- Use RLS policies to control data access at database level

**Route Protection:**
- Public routes (allow `anon`): `/`, `/generate`
- Protected routes (require `authenticated`): `/dashboard`, `/library`, `/admin`
- Auth routes: `/login`, `/signup`, `/auth/callback`

**NEVER:**
- Expose service role key to client-side code
- Skip authentication checks in protected routes
- Query database in middleware (use application layer instead)

### Error Handling Rules

**ALWAYS:**
- Use unified error response format (see API Route Rules)
- Log errors with structured format: `{ timestamp, level, message, requestId?, userId?, context? }`
- Provide user-friendly error messages (avoid technical jargon)
- Use error codes for programmatic error handling

**Error Boundaries:**
- Global: `app/error.tsx`
- Route-specific: `app/{route}/error.tsx`

**NEVER:**
- Expose stack traces to users
- Use inconsistent error formats
- Skip error logging
- Return generic "Something went wrong" messages

### Testing Rules

**ALWAYS:**
- Co-locate tests with source files: `audio-player.test.tsx` next to `audio-player.tsx`
- Write tests for all API routes
- Test error handling paths
- Use descriptive test names

**Test Organization:**
- Unit tests: Co-located with components
- Integration tests: `tests/integration/`
- E2E tests: `tests/e2e/`

**NEVER:**
- Skip tests for critical functionality
- Place all tests in separate directory (use co-located tests)
- Write tests that depend on external services without mocks

### File Organization Rules

**ALWAYS:**
- Place components in `components/` organized by feature
- Place API routes in `app/api/` organized by feature
- Place utilities in `lib/utils/` (generic) or `lib/{feature}/utils.ts` (feature-specific)
- Place types in `lib/types/` (Supabase types, API types, domain types)
- Place Zod schemas in `lib/schemas/` or co-located with types

**Directory Structure:**
```
app/              # Next.js App Router
components/       # React components
lib/              # Utilities, types, stores, integrations
supabase/         # Database migrations
public/           # Static assets
```

**NEVER:**
- Mix concerns in single files
- Place business logic in components (extract to utilities/services)
- Create deeply nested directory structures (max 3-4 levels)

### Import Rules

**ALWAYS:**
- Use path aliases: `@/components`, `@/lib`, `@/app`
- Group imports: external → internal → relative
- Use named imports for utilities, default imports for components

**Import Order:**
```typescript
// 1. External dependencies
import { useState } from 'react'
import { z } from 'zod'

// 2. Internal absolute imports
import { useAudioStore } from '@/lib/stores/audio-store'
import { formatDate } from '@/lib/utils/format'

// 3. Relative imports
import { AudioCard } from './audio-card'
```

**NEVER:**
- Use relative paths for cross-directory imports (use `@/` aliases)
- Mix import styles inconsistently

### Cloudflare Workers Rules

**ALWAYS:**
- Use `@opennextjs/cloudflare` adapter for deployment
- Configure `wrangler.toml` with compatibility flags: `nodejs_compat`
- Avoid Node.js-specific modules (`fs`, `path`) - complete file operations at build time
- Set environment variables in Cloudflare Dashboard

**NEVER:**
- Use Node.js file system APIs in runtime code
- Deploy without testing Cloudflare Workers compatibility

### Performance Rules

**ALWAYS:**
- Use `dynamic()` for lazy loading non-critical components
- Optimize bundle size (target: <500KB initial bundle)
- Use React Query caching for server state
- Implement code splitting at route level

**NEVER:**
- Import entire libraries when only one function is needed
- Skip bundle size monitoring
- Load all components on initial page load

---

## Common Pitfalls to Avoid

1. **Mixing frontend and backend phases** - Complete frontend UI first, then backend integration
2. **Implementing backend before UI approval** - Always get UI/UX confirmation first
3. **Mixing App Router and Pages Router patterns** - Use only App Router
4. **Skipping input validation** - Always validate with Zod
5. **Mutating state directly** - Always use immutable updates
6. **Inconsistent error handling** - Use unified error format
7. **Wrong naming conventions** - Follow database (snake_case), code (camelCase/PascalCase)
8. **Skipping RLS policies** - All tables must have RLS enabled
9. **Exposing service role keys** - Never use in client-side code
10. **Missing error boundaries** - Implement at global and route levels
11. **Inconsistent API responses** - Always use standard format
12. **Skipping tests** - Write tests for all critical functionality

---

## Quick Reference

**Start New Component:**
```typescript
// components/audio/audio-player.tsx
'use client' // Only if needed for interactivity

import { useState } from 'react'

export default function AudioPlayer({ src }: { src: string }) {
  // Component implementation
}
```

**Start New API Route:**
```typescript
// app/api/audio/generate/route.ts
import { NextResponse } from 'next/server'
import { z } from 'zod'

const schema = z.object({
  text: z.string().min(1).max(1000),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validated = schema.parse(body)
    
    // Implementation
    
    return NextResponse.json({
      status: 'success',
      data: { /* result */ }
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({
        status: 'error',
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid input',
          details: error.errors
        }
      }, { status: 400 })
    }
    
    return NextResponse.json({
      status: 'error',
      error: {
        code: 'TTS_PROVIDER_ERROR',
        message: 'Failed to generate audio'
      }
    }, { status: 500 })
  }
}
```

**Create Database Migration:**
```bash
supabase migration new create_audio_files
# Edit: supabase/migrations/YYYYMMDDHHMMSS_create_audio_files.sql
```

**Generate Supabase Types:**
```bash
supabase gen types typescript --local > lib/types/database.ts
```

---

_This context file is optimized for AI agent consumption. All rules are derived from the architecture document and implementation patterns. When in doubt, refer to `_bmad-output/architecture.md` for detailed architectural decisions._
