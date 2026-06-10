# System-Level Test Design

**Date:** 2025-12-17
**Author:** Wjsh
**Status:** Draft
**Project:** AudioFactory

---

## Testability Assessment

### Controllability: ✅ PASS

**System State Control:**
- ✅ **API Seeding**: Next.js API routes allow direct data seeding via `apiRequest` fixture (Playwright) or `cy.task` (Cypress). Can create users, audio files, groups, templates without UI navigation.
- ✅ **Database Reset**: Supabase CLI supports migration rollback and test database reset. Can use `supabase db reset` for clean state.
- ✅ **Factory Functions**: Architecture supports data factories (via `data-factories.md` patterns) for controlled test data generation.
- ✅ **External Dependencies Mockable**: TTS provider abstraction layer (adapter pattern) allows mocking TTS API responses. Can inject test doubles for Azure/Google/Baidu/iFlytek providers.

**Error Condition Triggering:**
- ✅ **API Failure Simulation**: Can mock TTS API failures via route interception (Playwright `context.route()`) or network stubbing (Cypress `cy.intercept()`).
- ✅ **Quota Exhaustion**: Can set `user_profiles.quota_used` to `quota_limit` via API seeding to trigger quota exhaustion scenarios.
- ✅ **Rate Limiting**: Can simulate rate limit violations by making rapid API requests or mocking `@upstash/ratelimit` responses.

**Test Environment Isolation:**
- ✅ **Guest vs Authenticated**: Can test both `anon` role (guest) and `authenticated` role via Supabase Auth tokens.
- ✅ **Admin Role**: Can set admin role via Supabase user metadata (`auth.users.raw_user_meta_data.role = 'admin'`).

**Concerns:**
- ⚠️ **TTS Provider Integration**: Real TTS API calls require external service availability. Recommendation: Use adapter pattern with mock implementations for unit/integration tests, real provider only for E2E smoke tests.

### Observability: ✅ PASS

**System State Inspection:**
- ✅ **Logging**: Architecture specifies structured logging (JSON format, log levels, request ID, user ID, timestamp). Can validate logs via monitoring integration (Sentry, Cloudflare Analytics).
- ✅ **Metrics**: Cloudflare Analytics provides performance metrics. Can validate Server-Timing headers in API responses for APM.
- ✅ **Health Checks**: Architecture specifies `/api/health` endpoint for system status monitoring (database, storage, TTS API).

**Test Result Determinism:**
- ✅ **No Race Conditions**: Polling mechanism (2-second intervals) is deterministic. Can use `waitForResponse()` instead of hard waits.
- ✅ **Clear Success/Failure**: Standardized error response format (`{ status: 'error', error: { code, message } }`) enables explicit assertions.

**NFR Validation:**
- ✅ **Performance Metrics**: Can use k6 for load testing (SLO/SLA thresholds: p95 < 500ms, error rate < 1%). Architecture supports performance monitoring via Cloudflare Analytics.
- ✅ **Security Audit Logs**: Architecture specifies security event logging (failed login attempts, unauthorized access, privilege escalation). Can validate via monitoring integration.

**Concerns:**
- ⚠️ **Real-time Progress Updates**: MVP uses polling (2-second intervals), which is testable but slower than SSE. Future SSE upgrade path is supported but not yet implemented.

### Reliability: ✅ PASS

**Test Isolation:**
- ✅ **Parallel-Safe**: Supabase supports concurrent test execution. Can use unique data via `faker` to prevent collisions.
- ✅ **Stateless Design**: API routes are stateless (no shared state between requests). Database state is isolated per test via cleanup.
- ✅ **Cleanup Discipline**: Architecture supports fixture auto-cleanup (via `fixture-architecture.md` patterns). Can delete test data after each test.

**Failure Reproducibility:**
- ✅ **Deterministic Waits**: Can use `waitForResponse()` instead of `waitForTimeout()`. Network-first pattern prevents race conditions.
- ✅ **Seed Data**: Can use factories with controlled seeds for reproducible test data.
- ✅ **HAR Capture**: Can capture network requests for debugging (Playwright HAR export, Cypress network recording).

**Component Coupling:**
- ✅ **Mockable Boundaries**: TTS provider abstraction layer allows mocking. API routes can be tested independently of TTS providers.
- ✅ **Dependency Injection**: Next.js App Router supports dependency injection patterns (can inject test doubles for TTS providers).

**Concerns:**
- ⚠️ **External Service Dependencies**: Supabase and TTS providers are external services. Recommendation: Use test containers or Supabase local development for integration tests, mock external services for unit tests.

---

## Architecturally Significant Requirements (ASRs)

### ASR-001: Guest Mode Support (Score: 6 - HIGH)

**Requirement:** System must support unauthenticated guest access with `anon` role (FR1, FR2, FR7, FR32).

**Architecture Decision:** Use Supabase `anon` role with RLS policies for guest access control.

**Testability Challenges:**
- Must test both guest and authenticated user flows
- RLS policies must be validated (guest cannot access protected resources)
- Guest data isolation (no persistent storage for guests)

**Risk Score:** Probability=2 (Possible), Impact=3 (Critical) = **Score 6**

**Mitigation:**
- Test guest access via `anon` key in API tests
- Validate RLS policies in integration tests
- E2E tests for guest audio generation workflow

**Owner:** QA Team
**Timeline:** Sprint 0

### ASR-002: TTS Provider Abstraction Layer (Score: 6 - HIGH)

**Requirement:** System must support multiple TTS providers (Azure, Google, Baidu, iFlytek) with abstraction layer (FR88, FR89).

**Architecture Decision:** Adapter pattern for TTS provider abstraction, supports future multi-provider selection.

**Testability Challenges:**
- Must test adapter pattern with multiple providers
- Mock TTS API responses for unit/integration tests
- Real provider integration for E2E smoke tests

**Risk Score:** Probability=2 (Possible), Impact=3 (Critical) = **Score 6**

**Mitigation:**
- Unit tests for adapter pattern (mock providers)
- Integration tests with test TTS provider (or mocked responses)
- E2E smoke tests with real provider (one provider for MVP)

**Owner:** Dev Team
**Timeline:** Sprint 0

### ASR-003: Real-time Progress Updates (Score: 4 - MEDIUM)

**Requirement:** System must provide progress updates for batch audio generation (FR23). MVP uses polling, architecture supports SSE upgrade.

**Architecture Decision:** Polling (2-second intervals) for MVP, API routes designed to support future SSE upgrade.

**Testability Challenges:**
- Polling mechanism is testable but slower than SSE
- Must validate progress endpoint (`/api/audio/generate/{id}/status`)
- Future SSE upgrade path must be validated

**Risk Score:** Probability=2 (Possible), Impact=2 (Degraded) = **Score 4**

**Mitigation:**
- API tests for progress endpoint
- E2E tests for batch generation with progress updates
- Architecture validation: API routes support SSE upgrade path

**Owner:** Dev Team
**Timeline:** Sprint 1

### ASR-004: Quota Management and Enforcement (Score: 6 - HIGH)

**Requirement:** System must enforce quota limits (FR57-FR61, NFR-DC1). Atomic transactions required for quota updates.

**Architecture Decision:** Quota tracking in `user_profiles` table, atomic transactions for quota updates, enforcement at API route layer.

**Testability Challenges:**
- Must test atomic quota updates (race conditions)
- Quota exhaustion scenarios
- Admin quota adjustment workflows

**Risk Score:** Probability=2 (Possible), Impact=3 (Critical) = **Score 6**

**Mitigation:**
- Integration tests for atomic quota updates (concurrent requests)
- E2E tests for quota exhaustion scenarios
- API tests for admin quota adjustment

**Owner:** Dev Team
**Timeline:** Sprint 1

### ASR-005: Security and Access Control (Score: 9 - CRITICAL)

**Requirement:** System must enforce authentication, authorization, and data access control (NFR-S1 to NFR-S11). Guest (`anon`), authenticated, and admin roles.

**Architecture Decision:** Supabase Auth + RLS policies + Next.js middleware for route protection.

**Testability Challenges:**
- Must test all three permission levels (guest, authenticated, admin)
- RLS policies must be validated
- Security vulnerabilities (SQL injection, XSS) must be tested

**Risk Score:** Probability=3 (Likely), Impact=3 (Critical) = **Score 9** ⚠️ **BLOCKER**

**Mitigation:**
- Security E2E tests (auth/authz, OWASP Top 10)
- Integration tests for RLS policies
- Penetration testing for SQL injection, XSS

**Owner:** Security Team
**Timeline:** Sprint 0 (CRITICAL)

### ASR-006: Performance SLO/SLA Compliance (Score: 6 - HIGH)

**Requirement:** System must meet performance targets (NFR-P1 to NFR-P8): Audio generation <5s (95th percentile), page load <2s, search <1s.

**Architecture Decision:** Cloudflare Workers for edge deployment, Supabase auto-scaling, performance monitoring via Cloudflare Analytics.

**Testability Challenges:**
- Must validate SLO/SLA thresholds with k6 load testing
- Performance regression testing
- Resource exhaustion scenarios

**Risk Score:** Probability=2 (Possible), Impact=3 (Critical) = **Score 6**

**Mitigation:**
- k6 load tests for SLO/SLA validation (p95 < 500ms, error rate < 1%)
- Performance baseline establishment
- CI integration for performance regression detection

**Owner:** Performance Team
**Timeline:** Sprint 1

---

## Test Levels Strategy

### Recommended Test Distribution

Based on architecture (Next.js App Router + Supabase + TTS providers):

- **Unit Tests: 60%** - Business logic, adapter pattern, validation schemas
- **Integration Tests: 25%** - API routes, database operations, TTS provider integration
- **E2E Tests: 15%** - Critical user journeys, security validation, visual regression

### Rationale

**Unit Tests (60%):**
- TTS provider adapter pattern (pure functions, mockable)
- Business logic (quota calculation, validation schemas)
- Utility functions (error handling, response formatting)
- Fast feedback, high coverage for business logic

**Integration Tests (25%):**
- API route contracts (Next.js Route Handlers)
- Database operations (Supabase queries, RLS policies)
- TTS provider integration (adapter + real provider or mock)
- Validates system boundaries without full UI

**E2E Tests (15%):**
- Critical user journeys (guest audio generation, registered user workflow, admin panel)
- Security validation (auth/authz, OWASP Top 10)
- Visual regression (responsive design, accessibility)
- Highest confidence, slowest execution

### Test Environment Requirements

**Local Development:**
- Supabase local instance (`supabase start`)
- Next.js dev server (`npm run dev`)
- Mock TTS providers for unit/integration tests

**Staging Environment:**
- Supabase staging project
- Cloudflare Workers staging deployment
- Real TTS provider (one provider for MVP)
- Test data factories for E2E tests

**CI/CD Environment:**
- Supabase test project (or test containers)
- Cloudflare Workers preview deployment
- Mock TTS providers (or test provider account)
- Parallel test execution (Playwright workers)

---

## NFR Testing Approach

### Security (NFR-S1 to NFR-S11)

**Tools:** Playwright E2E + Security Tools (OWASP ZAP, npm audit)

**Test Coverage:**
- ✅ Authentication: Unauthenticated access redirected (not exposed)
- ✅ Authorization: RBAC enforced (403 for insufficient permissions)
- ✅ Token expiry: Session expires after 24h inactivity or 7 days max
- ✅ Secret handling: Passwords never logged or exposed in errors
- ✅ OWASP Top 10: SQL injection blocked, XSS sanitized
- ✅ RLS policies: Guest (`anon`) cannot access protected resources
- ✅ Rate limiting: 429 responses handled gracefully

**Validation Criteria:**
- ✅ PASS: All 7 security tests green (auth, authz, token expiry, secret handling, SQL injection, XSS, RLS)
- ⚠️ CONCERNS: 1-2 tests failing with mitigation plan
- ❌ FAIL: Critical exposure (unauthenticated access, password leak, SQL injection succeeds)

**Owner:** Security Team
**Timeline:** Sprint 0

### Performance (NFR-P1 to NFR-P8)

**Tools:** k6 Load Testing (NOT Playwright for load testing)

**Test Coverage:**
- ✅ Audio generation: <5s (95th percentile), <3s average (NFR-P1)
- ✅ Page load: <2s initial load (NFR-P2)
- ✅ Search/filter: <1s response time (NFR-P3)
- ✅ File download: <1s download start (NFR-P4)
- ✅ Dashboard render: <1.5s for 1000 files (NFR-P5)
- ✅ Batch progress: <2s update interval (NFR-P6)
- ✅ API routes: <500ms non-generation routes (NFR-P7)
- ✅ Concurrent generation: 10 concurrent requests (NFR-P8)

**SLO/SLA Thresholds:**
- P95 request duration: <500ms
- P99 API duration: <1000ms
- Error rate: <1%

**Validation Criteria:**
- ✅ PASS: All SLO/SLA targets met with k6 profiling evidence
- ⚠️ CONCERNS: Trending toward limits (e.g., p95 = 480ms approaching 500ms)
- ❌ FAIL: SLO/SLA breached (e.g., p95 > 500ms) or error rate > 1%

**Owner:** Performance Team
**Timeline:** Sprint 1

### Reliability (NFR-R1 to NFR-R10)

**Tools:** Playwright E2E + API Tests

**Test Coverage:**
- ✅ Error handling: Graceful degradation (500 error → user-friendly message + retry)
- ✅ Retries: 3 attempts on transient failures (TTS API, network)
- ✅ Health checks: `/api/health` monitors database, storage, TTS API
- ✅ Circuit breaker: Opens after failure threshold (if implemented)
- ✅ Offline handling: Network disconnection graceful (if implemented)
- ✅ Transaction integrity: Database operations atomic (quota updates)

**Validation Criteria:**
- ✅ PASS: Error handling, retries, health checks verified (all 6 tests green)
- ⚠️ CONCERNS: Partial coverage (e.g., missing circuit breaker) or no telemetry
- ❌ FAIL: No recovery path (500 error crashes app) or unresolved crash scenarios

**Owner:** Dev Team
**Timeline:** Sprint 1

### Maintainability (NFR-M1 to NFR-M5)

**Tools:** CI Tools (GitHub Actions) + Playwright (Observability)

**Test Coverage:**
- ✅ Code quality: ESLint, Prettier enforced (CI)
- ✅ Structured logging: JSON format, log levels, request ID (Playwright validates telemetry headers)
- ✅ Configuration externalization: Environment variables (CI validation)
- ✅ Database migrations: Version controlled (Supabase CLI)
- ✅ API versioning: Not versioned for MVP (architecture supports future extension)

**Validation Criteria:**
- ✅ PASS: Clean code (80%+ coverage from CI, <5% duplication from CI), observability validated in E2E, no critical vulnerabilities from npm audit
- ⚠️ CONCERNS: Duplication >5%, coverage 60-79%, or unclear ownership
- ❌ FAIL: Absent tests (<60%), tangled implementations (>10% duplication), or no observability

**Owner:** Dev Team
**Timeline:** Sprint 0

---

## Test Environment Requirements

### Infrastructure Needs

**Local Development:**
- Supabase local instance (`supabase start`)
- Next.js dev server
- Mock TTS providers (unit/integration tests)
- Test database (isolated from development database)

**Staging Environment:**
- Supabase staging project
- Cloudflare Workers staging deployment
- Real TTS provider (one provider for MVP)
- Test data factories for E2E tests

**CI/CD Environment:**
- Supabase test project (or test containers)
- Cloudflare Workers preview deployment
- Mock TTS providers (or test provider account)
- Parallel test execution (Playwright workers=4)

### Test Data Management

**Factories:**
- User factories (guest, authenticated, admin)
- Audio file factories (with metadata)
- Group factories
- Template factories

**Fixtures:**
- Auth state fixtures (guest, authenticated, admin)
- Database seed fixtures (test data setup)
- Auto-cleanup fixtures (test data teardown)

---

## Testability Concerns

### ⚠️ CONCERNS (Non-Blocking)

1. **TTS Provider Integration Testing:**
   - Real TTS API calls require external service availability
   - **Mitigation:** Use adapter pattern with mock implementations for unit/integration tests, real provider only for E2E smoke tests
   - **Owner:** Dev Team
   - **Timeline:** Sprint 0

2. **Real-time Progress Updates:**
   - Polling mechanism (2-second intervals) is testable but slower than SSE
   - **Mitigation:** Use `waitForResponse()` for deterministic waits, validate progress endpoint in API tests
   - **Owner:** Dev Team
   - **Timeline:** Sprint 1

3. **External Service Dependencies:**
   - Supabase and TTS providers are external services
   - **Mitigation:** Use Supabase local development for integration tests, mock external services for unit tests
   - **Owner:** Dev Team
   - **Timeline:** Sprint 0

### ❌ FAIL (Blockers)

1. **Security Testing (ASR-005):**
   - Critical security requirements (Score=9) must be validated before release
   - **Action Required:** Security E2E tests (auth/authz, OWASP Top 10) must pass 100%
   - **Owner:** Security Team
   - **Timeline:** Sprint 0 (CRITICAL)

---

## Recommendations for Sprint 0

### Framework Setup (`*framework` workflow)

1. **Test Framework Selection:**
   - Playwright for E2E and API tests (Next.js App Router support)
   - Vitest or Jest for unit tests (TypeScript support)
   - k6 for performance/load testing (SLO/SLA validation)

2. **Test Infrastructure:**
   - Set up Supabase local development (`supabase start`)
   - Configure test database (isolated from development)
   - Set up test data factories (user, audio file, group, template)

3. **CI/CD Integration:**
   - GitHub Actions workflow for test execution
   - Parallel test execution (Playwright workers=4)
   - Test coverage reporting (80% minimum)

### CI Setup (`*ci` workflow)

1. **Test Execution:**
   - Unit tests: Run on every commit (<5 min)
   - Integration tests: Run on PR to main (<10 min)
   - E2E tests: Run on PR to main (<30 min)
   - Performance tests: Run nightly (k6 load tests)

2. **Quality Gates:**
   - P0 tests: 100% pass rate (no exceptions)
   - P1 tests: ≥95% pass rate (waivers required for failures)
   - Test coverage: ≥80% for critical paths
   - Security tests: 100% pass rate (no exceptions)

3. **Artifact Management:**
   - Test reports (Playwright HTML reports)
   - Coverage reports (coverage/coverage-summary.json)
   - Performance reports (k6 JSON output)

---

## Summary

**Testability Assessment:**
- ✅ Controllability: PASS (API seeding, database reset, mockable dependencies)
- ✅ Observability: PASS (logging, metrics, health checks)
- ✅ Reliability: PASS (test isolation, failure reproducibility, mockable boundaries)

**Architecturally Significant Requirements:**
- 6 ASRs identified (1 critical blocker: Security)
- High-priority risks (Score ≥6): 4 ASRs
- Critical blocker (Score=9): Security (ASR-005)

**Test Levels Strategy:**
- Unit: 60% (business logic, adapter pattern)
- Integration: 25% (API routes, database operations)
- E2E: 15% (critical user journeys, security)

**NFR Testing:**
- Security: Playwright E2E + Security Tools
- Performance: k6 Load Testing
- Reliability: Playwright E2E + API Tests
- Maintainability: CI Tools + Playwright (Observability)

**Next Steps:**
1. Run `*framework` workflow to set up test infrastructure
2. Run `*ci` workflow to configure CI/CD pipeline
3. Address critical security blocker (ASR-005) in Sprint 0
4. Establish performance baselines with k6 load tests

---

**Generated by:** BMad TEA Agent - Test Architect Module
**Workflow:** `_bmad/bmm/testarch/test-design`
**Version:** 4.0 (BMad v6)
