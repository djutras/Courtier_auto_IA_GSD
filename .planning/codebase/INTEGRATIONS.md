# External Integrations

**Analysis Date:** 2026-01-31

## APIs & External Services

**AI & Language Models:**
- OpenRouter (Google Gemini 2.0 Flash) - Powers the Sam chatbot assistant
  - SDK/Client: `openai` npm package (configured for OpenRouter base URL)
  - Auth: `VITE_OPENROUTER_API_KEY` environment variable
  - Usage: `src/services/openai.ts` - `sendMessageToOpenAI()` function
  - Model: `google/gemini-2.0-flash-001`
  - Config: 1000 max tokens, 0.7 temperature for natural conversation

**Email Service:**
- SendGrid - Transactional email provider for sending customer notifications
  - SDK/Client: HTTP API calls via fetch (no npm package)
  - Auth: `SENDGRID_API_KEY` (server-side only)
  - Usage: `netlify/functions/send-email.ts` handler
  - Endpoints:
    - POST to `https://api.sendgrid.com/v3/mail/send` for sending emails
    - Email saved to database before and after sending

**Automation Platform:**
- Make.com (formerly Integromat) - Webhook for external automation workflows
  - SDK/Client: HTTP POST via fetch
  - Auth: URL-based webhook (no auth header)
  - Usage: `src/services/webhook.ts` - `sendToMakeWebhook()` function
  - Endpoint: `VITE_MAKE_WEBHOOK_URL` (from env)
  - Payload structure: `WebhookPayload` interface with conversation data

## Data Storage

**Databases:**
- Supabase (PostgreSQL) - Primary database for form submissions and chat conversations
  - Connection: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` environment variables
  - Client: `@supabase/supabase-js` npm package
  - Service file: `src/services/supabase.ts`
  - Tables:
    - `vehicle_submissions` - Vehicle purchase requests from form (VehicleSubmission interface)
    - `chat_conversations` - Chat history and transcripts (ChatConversation interface)
    - `emails` - Email send log (from serverless function)

**File Storage:**
- Local filesystem only - No external cloud storage configured

**Caching:**
- None - No caching layer detected (could benefit from Redis in future)

## Authentication & Identity

**Auth Provider:**
- Custom implementation - No third-party auth service (Supabase auth not used)
- Privacy mechanism: Client provides name, email, phone via form
- Chat sessions: Unique `conversation_id` generated per session (`chat_${timestamp}`)
- Database access: Supabase anonymous key (no user authentication)

## Monitoring & Observability

**Error Tracking:**
- None - No external error tracking service (Sentry, Rollbar, etc.)
- Console logging used for debugging throughout codebase

**Logs:**
- Netlify function logs for serverless execution
- Browser console logs for client-side operations
- Database logs stored in Supabase `emails` table

## CI/CD & Deployment

**Hosting:**
- Netlify (primary platform)
  - Build command: `npm run build`
  - Publish directory: `dist`
  - Functions directory: `netlify/functions`
  - Node bundler: esbuild

- Vercel (alternative/secondary)
  - `vercel.json` rewrites configured for SPA routing
  - Not actively used but configured

**CI Pipeline:**
- None - No automated CI/CD pipeline detected (no GitHub Actions, GitLab CI, etc.)
- Manual deployment via git push to Netlify/Vercel

## Environment Configuration

**Required env vars:**

Client-side (.env - VITE_ prefix):
- `VITE_OPENROUTER_API_KEY` - Critical for AI chatbot
- `VITE_SUPABASE_URL` - Critical for database
- `VITE_SUPABASE_ANON_KEY` - Critical for database access
- `VITE_MAKE_WEBHOOK_URL` - Optional (used for external automation)

Server-side (Netlify environment):
- `SENDGRID_API_KEY` - Critical for email service
- `SENDGRID_FROM_EMAIL` - Default: `info@opportunitesparcourriel.com`
- `SENDGRID_TO_EMAIL` - Default: `djutras@opportunitesparcourriel.com`
- `SUPABASE_ANON_KEY` - Critical for serverless function database access

**Secrets location:**
- Client: `.env` file (Vite runtime environment)
- Server: Netlify environment variable settings (web dashboard)
- No secrets management tool (Doppler, HashiCorp Vault, etc.)

## Webhooks & Callbacks

**Incoming:**
- None - No external webhooks received by this application

**Outgoing:**
- Make.com webhook - Triggered after chat contact collection
  - Endpoint: `src/services/webhook.ts` - `sendToMakeWebhook()`
  - Payload: `WebhookPayload` with conversation history and dealer email details
  - Used in: `src/hooks/useSamChat.ts` (not currently invoked, available for future use)
  - Make.com likely handles downstream dealer notification automation

**Email Flow:**
1. Client-side form/chat submission
2. POST to `/.netlify/functions/send-email` (client-side fetch)
3. Netlify function calls SendGrid API
4. Email logged to Supabase `emails` table before/after send attempt

**Chat Database Flow:**
1. Chat message exchange in React component
2. Save to Supabase `chat_conversations` table via `saveChatConversation()`
3. Optional webhook to Make.com for external workflow

## Data Integration Points

**Vehicle Form Submission Flow:**
1. User submits `VehicleForm.tsx`
2. `saveVehicleSubmission()` saves to Supabase
3. Email generated and sent via Netlify function
4. Form data persisted for admin dashboard access

**Chat Submission Flow:**
1. Chat completion triggers special tag parsing in `useSamChat.ts`
2. When `[CONTACT_COLLECTED: {...}]` tag detected:
   - Save to Supabase `chat_conversations` table
   - Send contact email via `sendEmail()` (Netlify function)
   - Optional: Trigger Make.com webhook for dealership automation
3. Conversation history pruned to 30 messages for token management

---

*Integration audit: 2026-01-31*
