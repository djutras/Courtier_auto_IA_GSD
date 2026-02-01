# Testing Patterns

**Analysis Date:** 2026-01-31

## Test Framework

**Status:** No testing framework configured

- **Test Runner:** Not installed (no Jest, Vitest, or Mocha detected in package.json)
- **Assertion Library:** Not applicable
- **Configuration:** No test config files present (jest.config.*, vitest.config.*, etc.)

**Run Commands:**
```bash
npm run dev              # Run development server (only current command available)
npm run build           # Build for production
npm run lint            # Run ESLint
npm run preview         # Preview production build
```

No dedicated testing commands exist in `package.json`.

## Test File Organization

**Current State:**
- Zero test files in `src/` directory
- No `.test.ts`, `.test.tsx`, `.spec.ts`, or `.spec.tsx` files present
- Test files are expected to be co-located with implementation but are entirely absent

**Suggested Structure (if testing were implemented):**
```
src/
├── components/
│   ├── Chat.tsx
│   ├── Chat.test.tsx          # Would be co-located
│   ├── ChatMessage.tsx
│   └── ChatMessage.test.tsx
├── hooks/
│   ├── useSamChat.ts
│   └── useSamChat.test.ts
├── services/
│   ├── openai.ts
│   └── openai.test.ts
└── utils/
    ├── dealerEmail.ts
    └── dealerEmail.test.ts
```

## Test Coverage Gaps

**Critical Untested Areas:**

**1. Chat Conversation Logic (`useSamChat.ts`):**
- What's not tested: Message state management, language switching, special tag parsing
- Files: `src/hooks/useSamChat.ts`
- Risk: Parse failures for `[ESCALATION_NEEDED]`, `[CALLBACK_REQUEST]`, `[CONTACT_COLLECTED]` tags go undetected
- Priority: HIGH

**2. Data Extraction (`dealerEmail.ts`):**
- What's not tested: Vehicle profile extraction from conversation history, regex pattern matching, multi-strategy extraction
- Files: `src/utils/dealerEmail.ts`
- Risk: Email subject/body generation may produce malformed output; extraction strategies fail silently
- Priority: HIGH

**3. API Integration (`sam.ts`, `openai.ts`):**
- What's not tested: OpenAI API calls, error handling, language parameter propagation
- Files: `src/api/sam.ts`, `src/services/openai.ts`
- Risk: API failures not caught early; malformed requests to dealerships
- Priority: HIGH

**4. Form Validation (`VehicleForm.tsx`):**
- What's not tested: Multi-step form progression, input validation, step navigation
- Files: `src/components/VehicleForm.tsx`
- Risk: Invalid data submitted; form state corruption on back/forward navigation
- Priority: MEDIUM

**5. Database Operations (`supabase.ts`):**
- What's not tested: Vehicle submission persistence, chat conversation saving, email extraction
- Files: `src/services/supabase.ts`
- Risk: Data loss, duplicate submissions, corrupted records
- Priority: MEDIUM

**6. Webhook Processing (`webhook.ts`):**
- What's not tested: Webhook payload validation, error handling, retry logic
- Files: `src/services/webhook.ts`
- Risk: Dealership notification failures go undetected
- Priority: MEDIUM

**7. Email Generation (`sendgrid.ts`):**
- What's not tested: Email sending, template rendering, address validation
- Files: `src/services/sendgrid.ts`
- Risk: Invalid emails sent to users; template errors manifest in production
- Priority: MEDIUM

**8. Component Rendering (`Chat.tsx`, `Navigation.tsx`):**
- What's not tested: UI state transitions, button clicks, message display
- Files: `src/components/Chat.tsx`, `src/components/Navigation.tsx`
- Risk: UI bugs, accessibility issues, broken layouts
- Priority: LOW (visual regression could be caught with screenshots)

## Recommended Testing Strategy

**Phase 1 (Critical):**
1. Set up Vitest (lightweight alternative to Jest for React/TypeScript)
2. Add test utilities: `@testing-library/react`, `@testing-library/user-event`
3. Test `dealerEmail.ts` extraction strategies (highest impact)
4. Test `useSamChat.ts` special tag parsing

**Phase 2 (Important):**
1. Test service layer: `openai.ts`, `supabase.ts`, `webhook.ts`
2. Test form component: `VehicleForm.tsx`
3. Add integration tests for chat flow

**Phase 3 (Nice to have):**
1. E2E tests with Playwright/Cypress
2. Visual regression tests
3. Performance testing for large conversation histories

## No Manual Testing Notes

This codebase has no observable:
- Test utilities or test helpers
- Mock/stub patterns documented
- Fixture data for testing
- Test configuration files
- Pre-commit hooks for test enforcement

All testing would need to be built from scratch.

---

*Testing analysis: 2026-01-31*
