# Architecture

**Analysis Date:** 2026-01-31

## Pattern Overview

**Overall:** Multi-page SPA with AI chatbot as primary interface, supplemented by form-based vehicle submission flows. Client-side rendering with server-side functions for email delivery and webhooks.

**Key Characteristics:**
- React SPA with React Router for navigation
- AI-powered conversational interface using OpenAI/OpenRouter
- Dual interaction patterns: Chat-based (Chat.tsx, HybridPage.tsx) and Form-based (VehicleForm.tsx)
- Real-time conversation persistence with Supabase
- Webhook integration with Make.com for dealership coordination
- Server-side email handling via Netlify/Vercel functions

## Layers

**Presentation Layer:**
- Purpose: React components rendering UI and handling user interactions
- Location: `src/components/`
- Contains: Page components (Chat, HybridPage, VehicleForm, Inscription, etc.), UI components (ChatMessage, ChatInput, Navigation, Footer)
- Depends on: Hooks (useSamChat), Services (openai, supabase, sendgrid, webhook)
- Used by: Router in App.tsx

**Logic/State Management Layer:**
- Purpose: Custom React hooks managing application state and side effects
- Location: `src/hooks/`
- Contains: `useSamChat` - manages chat history, language switching, escalation, callbacks, contact collection
- Depends on: API handlers (api/sam.ts), Services (openai, supabase, sendgrid)
- Used by: Chat, HybridPage, AutomatedChatTest components

**API/Business Logic Layer:**
- Purpose: Orchestrate AI interactions and message handling
- Location: `src/api/sam.ts`, `src/lib/chatWithSam.ts`
- Contains: samHandler - error-wrapped OpenAI interface; chatWithSam - conversation management with welcome messages
- Depends on: Services (openai)
- Used by: useSamChat hook

**Service Layer:**
- Purpose: External integrations and data persistence
- Location: `src/services/`
- Contains:
  - `openai.ts` - OpenAI/OpenRouter client with system prompts and model configuration
  - `supabase.ts` - Database operations for vehicle submissions and chat conversations
  - `sendgrid.ts` - Email sending via Netlify serverless functions
  - `webhook.ts` - Make.com webhook integration for dealership requests
- Depends on: External APIs (OpenAI, Supabase, Make.com), Netlify functions
- Used by: Hooks, components

**Data/Utilities Layer:**
- Purpose: Static data, type definitions, and helper functions
- Location: `src/data/`, `src/types/`, `src/utils/`
- Contains:
  - `carModels.ts` - Vehicle brand/model/trim data with lookup functions
  - `chat.ts` - TypeScript interfaces for messages, escalation, callbacks
  - `dealerEmail.ts` - Email template generation utilities
- Depends on: None (pure data/utilities)
- Used by: All other layers

**Serverless Functions Layer:**
- Purpose: Handle operations requiring server-side execution
- Location: `api/send-email.ts`, `netlify/functions/send-email.ts`
- Contains: Email delivery via SendGrid, database persistence of email records
- Depends on: SendGrid SDK, Supabase REST API
- Used by: sendgrid.ts service

## Data Flow

**Chat Conversation Flow:**

1. User sends message in Chat.tsx
2. Message passed to useSamChat.send()
3. samHandler calls chatWithSam(history, language)
4. chatWithSam calls sendMessageToOpenAI with system prompt (openai.ts)
5. OpenRouter/OpenAI returns response containing plain text + optional special tags
6. useSamChat.parseSpecialTags() extracts tags:
   - `[ESCALATION_NEEDED: {reason: "..."}]` → setEscalation
   - `[CALLBACK_REQUEST: {name, phone, time, subject}]` → setCallbackRequest
   - `[CONTACT_COLLECTED: {name, city, email, phone, vehicle1, vehicle2, budget, urgency, privacy}]` → setContactCollected
7. Conversation pruned to 30 messages (pruneForTokens) and saved to Supabase
8. If CONTACT_COLLECTED tag found, sendContactEmail() sends notification to samcourtierhelp@parcourriel.ca
9. Response displayed in Chat.tsx with cleaned tags removed

**Vehicle Form Submission Flow:**

1. User fills multi-step form in HybridPage.tsx or VehicleForm.tsx
2. Form data collected in FormData state object
3. On submit:
   - sendToMakeWebhook(formData) sends to Make.com dealership workflow
   - saveVehicleSubmission(formData) persists to Supabase vehicles table
   - sendEmail() called with generated HTML template (dealerEmail.ts)
4. Success state displays confirmation to user

**State Management:**

- Chat state: Managed by useSamChat hook (history, language, escalation, callbackRequest, contactCollected)
- Form state: Local component state (HybridPage.tsx, VehicleForm.tsx use useState)
- Global language: Stored in localStorage, broadcast via custom event 'languageChange'
- Conversation persistence: Every message exchange auto-saved to Supabase with full history array

## Key Abstractions

**AI Assistant "Sam":**
- Purpose: Personified AI broker conducting conversations about vehicle needs
- Examples: `src/api/sam.ts`, `src/lib/chatWithSam.ts`, system prompts in `src/services/openai.ts`
- Pattern: Prompt-based behavior steering with special tag parsing for actions (escalation, callbacks, contact collection)

**Multi-Step Form Wizard:**
- Purpose: Guide users through structured vehicle submission with dynamic model/trim selection
- Examples: `src/components/HybridPage.tsx`, `src/components/VehicleForm.tsx`
- Pattern: Step array with dynamic options based on previous answers, form validation before submission

**Language Switching:**
- Purpose: Support bilingual (French/English) interface with dual system prompts
- Examples: Used throughout components, stored in localStorage, triggers full conversation reset in useSamChat
- Pattern: Language prop passed to OpenAI prompt selection; localStorage event broadcast to other components

**Conversation Tagging System:**
- Purpose: Embed structured data in AI responses to trigger application actions
- Pattern: AI system prompt instructs model to include tags in specific format; regex parsing extracts and validates

## Entry Points

**Web Application:**
- Location: `src/main.tsx`
- Triggers: Browser loads page at `http://localhost:5173` or deployed domain
- Responsibilities: Mount React app to DOM, initialize Router, render App component

**App Router:**
- Location: `src/App.tsx`
- Triggers: Browser navigation to route
- Responsibilities: Define routes, render Navigation, switch between page components

**Primary Pages:**
- `src/components/Chat.tsx` - AI chat interface (default landing at `/chat`)
- `src/components/HybridPage.tsx` - Dual-mode form (default redirect to `/hybrid`)
- `src/components/VehicleForm.tsx` - Dedicated form submission
- `src/components/Inscription.tsx` - User registration/listing endpoint

**Serverless Functions:**
- Location: `api/send-email.ts`, `netlify/functions/send-email.ts`
- Triggers: HTTP POST to `/.netlify/functions/send-email`
- Responsibilities: Call SendGrid API, log sent emails to Supabase, return confirmation

## Error Handling

**Strategy:** Try-catch blocks at service layer with user-facing error messages in both French and English

**Patterns:**
- OpenAI API errors: Caught in chatWithSam, thrown with localized error message, displayed in Chat component
- Supabase errors: Caught with console.warn; graceful degradation (conversation continues without persistence)
- Webhook errors: Caught in sendToMakeWebhook; console log warning but user submission still persists to Supabase
- Email errors: Caught in sendContactEmail; console warning but doesn't block main flow
- Browser API errors: Catch blocks for localStorage access (language switching)

## Cross-Cutting Concerns

**Logging:** Console.log and console.error used throughout for debugging; no centralized logger

**Validation:**
- Form validation: Checked in components before submission (name, email pattern in dealerEmail)
- Email extraction: Regex pattern in supabase.ts extractEmailFromText function
- Trim data: Model-dependent validation using carModels.ts data

**Authentication:**
- No user login; Supabase configured with public anon key (row-level security needed in production)
- Password protected routes via PasswordProtected component wrapping `/automated-test`, `/submissions`
- Password checked via localStorage.getItem('adminPassword')

**Language/Localization:**
- System prompts in both French and English in openai.ts (SYSTEM_PROMPT_FR, SYSTEM_PROMPT_EN)
- UI text hardcoded with ternary operators checking language state
- Vehicle data (popular vehicles, Quebec cities) duplicated in French/English

**Rate Limiting:** No rate limiting implemented; OpenRouter API key exposed in browser (.env VITE_* variables)

---

*Architecture analysis: 2026-01-31*
