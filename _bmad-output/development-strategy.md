# AudioFactory Development Strategy

**Last Updated:** 2025-12-18

## Frontend-First Development Approach

### Core Principle

**All feature modules must follow a Frontend-First development strategy:**
1. Complete frontend UI and interactions first (with mock data)
2. Get UI/UX confirmation and approval
3. Then implement backend integration and real functionality

### Why This Approach?

- **Faster Iteration:** UI changes are easier and faster than backend changes
- **Clear Validation:** Stakeholders can see and approve UI before backend work
- **Reduced Rework:** UI approved before backend prevents integration rework
- **Better Focus:** Developers focus on one concern at a time (UI vs. Backend)
- **Parallel Development:** Frontend can be developed while backend is being designed

### Development Phases

#### Phase 1: Frontend UI Implementation

**Objective:** Create complete, polished UI with all user interactions

**What to Implement:**
- ✅ All UI components and layouts
- ✅ All user interactions (clicks, forms, navigation)
- ✅ Client-side validation
- ✅ Loading states and UI feedback
- ✅ Error states (UI only, no real error handling)
- ✅ Responsive design
- ✅ Accessibility features

**What NOT to Implement:**
- ❌ Backend API endpoints
- ❌ Real data fetching from databases
- ❌ Actual business logic execution
- ❌ Real authentication flows (use mock auth state)
- ❌ Real file operations

**Data Strategy:**
- Use TypeScript interfaces/types matching expected API contracts
- Create mock data files or inline mock data
- Use client-side state management (Zustand, React Context, React Query with mock data)

**Example:**
```typescript
// ✅ Good: Frontend phase
const mockAudioFiles = [
  { id: '1', title: 'Sample Audio', duration: 30, createdAt: '2025-12-18' }
]

// ❌ Bad: Frontend phase
const { data } = await fetch('/api/audio/files') // Don't do this yet
```

#### Phase 2: Backend Integration

**Objective:** Connect frontend to real backend services

**When to Start:**
- ✅ Frontend UI is complete and polished
- ✅ UI/UX has been reviewed and approved
- ✅ All interactions work with mock data
- ✅ Stakeholders have confirmed the UI approach

**What to Implement:**
- ✅ Backend API endpoints (Next.js API routes)
- ✅ Database operations (Supabase)
- ✅ Real authentication and authorization
- ✅ Business logic and validation
- ✅ Replace mock data with real API calls
- ✅ Error handling and edge cases
- ✅ File operations (upload, download, storage)

**Integration Steps:**
1. Replace mock data with API calls
2. Update state management to use React Query with real endpoints
3. Add server-side validation
4. Implement error handling
5. Add loading states for async operations
6. Test end-to-end flows

### Implementation Guidelines

#### For Story Development

**Frontend Stories:**
- Story title: "Frontend: [Feature Name] UI"
- Focus: UI components, layouts, interactions
- Acceptance criteria: UI functionality, not backend functionality
- Example: "Frontend: Audio Generation Form UI"

**Backend Stories:**
- Story title: "Backend: [Feature Name] API Integration"
- Focus: API endpoints, database, business logic
- Acceptance criteria: Backend functionality, data persistence
- Example: "Backend: Audio Generation API Integration"

#### Mock Data Patterns

**TypeScript Interfaces:**
```typescript
// Define API contract upfront
interface AudioFile {
  id: string
  title: string
  duration: number
  createdAt: string
  url?: string
}

// Use in frontend with mock data
const mockFiles: AudioFile[] = [...]
```

**Mock Services:**
```typescript
// lib/mocks/audio-service.ts
export const mockAudioService = {
  async generateAudio(params: GenerateParams): Promise<AudioFile> {
    // Return mock data
    return { id: 'mock-1', ... }
  }
}
```

#### State Management During Frontend Phase

- **Zustand:** For UI state (modals, forms, selections)
- **React Context:** For mock auth state, theme
- **React Query:** Can be used with mock data/mock functions
- **Local State:** For component-specific UI state

### Examples by Feature Module

#### Example 1: Audio Generation

**Frontend Phase:**
- Create generation form with all inputs
- Add parameter selection (voice, language, speed)
- Implement preview/playback UI (with mock audio URL)
- Create download button (mock download)
- Add progress indicators (mock progress)
- Error states UI (no real error handling)

**Backend Phase:**
- Implement `/api/audio/generate` endpoint
- Connect to TTS provider
- Replace mock audio with real generation
- Implement real file download
- Add real error handling

#### Example 2: Audio Library

**Frontend Phase:**
- Create library list/grid view
- Add filtering and sorting UI
- Implement file card components
- Add delete/rename actions (UI only)
- Create empty states
- Use mock file list data

**Backend Phase:**
- Implement `/api/audio/files` endpoint
- Connect to Supabase database
- Replace mock data with real queries
- Implement real delete/rename operations
- Add pagination and filtering

#### Example 3: User Authentication

**Frontend Phase:**
- Create login/signup forms
- Add form validation
- Implement auth UI flows
- Create protected route UI (mock auth state)
- Add logout button
- Use mock user state

**Backend Phase:**
- Implement Supabase auth integration
- Add real session management
- Implement protected routes with middleware
- Connect forms to auth API
- Replace mock auth with real auth

### Story Creation Guidelines

When creating stories, split them into:

1. **Frontend Story:** `Frontend: [Feature] UI Implementation`
   - All UI components
   - All interactions
   - Mock data
   - Client-side validation

2. **Backend Story:** `Backend: [Feature] API Integration`
   - API endpoints
   - Database operations
   - Real business logic
   - Server-side validation

### Quality Checklist

**Frontend Phase Complete When:**
- [ ] All UI components are implemented
- [ ] All user interactions work
- [ ] UI is responsive and accessible
- [ ] Mock data is used throughout
- [ ] Loading and error states are shown (UI only)
- [ ] UI has been reviewed and approved

**Backend Phase Complete When:**
- [ ] All API endpoints are implemented
- [ ] Mock data is replaced with real API calls
- [ ] Database operations work correctly
- [ ] Error handling is implemented
- [ ] End-to-end flows work
- [ ] Tests are written and passing

### Common Pitfalls to Avoid

1. **Don't mix phases:** Don't implement backend while doing frontend
2. **Don't skip mock data:** Always use proper mock data structure
3. **Don't forget API contracts:** Define interfaces upfront
4. **Don't rush backend:** Wait for UI approval before backend work
5. **Don't hardcode:** Use proper state management even with mocks

### Migration from Mock to Real

When moving from frontend to backend phase:

1. Keep the same TypeScript interfaces
2. Replace mock service calls with real API calls
3. Update React Query keys to match real endpoints
4. Add error handling that was missing
5. Test thoroughly with real data

### This Strategy Applies To:

- ✅ All Epic 1+ stories (user-facing features)
- ✅ All UI components and pages
- ✅ All user workflows
- ✅ All feature modules

### Exceptions:

- Infrastructure stories (Epic 0) may combine frontend and backend
- Database schema stories are backend-only
- API infrastructure setup is backend-only

---

**Remember:** Frontend first, backend later. Get UI approval, then integrate.
