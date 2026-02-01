# Codebase Structure

**Analysis Date:** 2026-01-31

## Directory Layout

```
Courtier_auto_IA_GSD/
├── api/                      # Vercel serverless functions
│   └── send-email.ts         # Email delivery handler
├── netlify/                  # Netlify serverless functions
│   └── functions/
│       └── send-email.ts     # Email delivery handler (alternative)
├── public/                   # Static assets
├── src/                      # Main application source
│   ├── components/           # React page and UI components
│   ├── api/                  # API/handler layer
│   ├── data/                 # Static data (vehicle models)
│   ├── hooks/                # Custom React hooks
│   ├── lib/                  # Business logic functions
│   ├── services/             # External service integrations
│   ├── types/                # TypeScript interfaces
│   ├── utils/                # Helper functions and utilities
│   ├── App.tsx               # Main application router
│   ├── main.tsx              # React entry point
│   └── index.css             # Global styles (Tailwind)
├── dist/                     # Build output (generated)
├── node_modules/             # Dependencies (generated)
├── .planning/                # GSD planning documents
├── index.html                # HTML template
├── vite.config.ts            # Vite build config
├── tsconfig.json             # TypeScript root config
├── tsconfig.app.json         # TypeScript app config
├── tsconfig.node.json        # TypeScript node config
├── package.json              # NPM dependencies
├── package-lock.json         # Dependency lock
├── eslint.config.js          # ESLint configuration
├── tailwind.config.js        # Tailwind CSS config
├── postcss.config.js         # PostCSS config
├── netlify.toml              # Netlify build/function config
├── vercel.json               # Vercel deployment config
├── .env                      # Environment variables (secrets)
├── .gitignore                # Git ignore rules
└── README.md                 # Project README
```

## Directory Purposes

**src/components/:**
- Purpose: React page and UI components for the application interface
- Contains: 15 component files (Chat, HybridPage, VehicleForm, Navigation, etc.)
- Key files:
  - `Chat.tsx` - Main AI chatbot interface
  - `HybridPage.tsx` - Dual-mode form (chat + form vehicle submission)
  - `VehicleForm.tsx` - Dedicated multi-step vehicle form
  - `Navigation.tsx` - Top navigation bar with language switcher
  - `PasswordProtected.tsx` - HOC for admin routes
  - `EmailsDashboard.tsx`, `SubmissionsDashboard.tsx` - Admin dashboards

**src/api/:**
- Purpose: API handlers and orchestration layer
- Contains: `sam.ts` - Error-wrapped handler for OpenAI chat requests

**src/data/:**
- Purpose: Static data used throughout the app
- Contains: `carModels.ts` - Vehicle manufacturer/model/trim data with lookup functions

**src/hooks/:**
- Purpose: Custom React hooks for state management and side effects
- Contains: `useSamChat.ts` - Manages chat state, special tag parsing, conversation persistence

**src/lib/:**
- Purpose: Business logic and library functions
- Contains: `chatWithSam.ts` - Chat conversation orchestration with welcome messages

**src/services/:**
- Purpose: External service integrations
- Contains:
  - `openai.ts` - OpenRouter/OpenAI client with French/English system prompts
  - `supabase.ts` - Database client for vehicle submissions and chat conversations
  - `sendgrid.ts` - Email delivery via Netlify serverless functions
  - `webhook.ts` - Make.com webhook integration for dealership coordination

**src/types/:**
- Purpose: TypeScript type definitions and interfaces
- Contains: `chat.ts` - Message, ChatResponse, EscalationInfo, CallbackRequest, ContactCollected types

**src/utils/:**
- Purpose: Utility functions and helpers
- Contains: `dealerEmail.ts` - Email template generation functions

**api/ and netlify/functions/:**
- Purpose: Serverless function handlers for backend operations
- Contains: Email sending logic that runs on Netlify/Vercel infrastructure
- Note: Both directories have send-email.ts; deploy uses Netlify primarily

## Key File Locations

**Entry Points:**
- `src/main.tsx` - React root mount point
- `src/App.tsx` - React Router configuration and main page layout
- `index.html` - HTML template served to browser

**Configuration:**
- `vite.config.ts` - Vite build tool configuration
- `tsconfig.app.json` - TypeScript compiler options (ES2020 target, strict mode)
- `netlify.toml` - Netlify build command and function routing
- `package.json` - Dependencies (React 18.3.1, TypeScript 5.5.3, Vite 5.4.2)
- `.env` - Environment secrets (OpenRouter API key, Supabase credentials, Make.com webhook URL)

**Core Logic:**
- `src/hooks/useSamChat.ts` - Central chat state management and conversation flow
- `src/services/openai.ts` - AI system prompts and OpenRouter client configuration
- `src/components/Chat.tsx` - Chat UI and user interaction handling
- `src/components/HybridPage.tsx` - Form + chat interface with language support

**Testing:**
- No test files found (*.test.ts, *.spec.ts)

## Naming Conventions

**Files:**
- Components: `PascalCase.tsx` (e.g., `Chat.tsx`, `VehicleForm.tsx`)
- Services: `camelCase.ts` (e.g., `openai.ts`, `supabase.ts`)
- Hooks: `useXxx.ts` with camelCase (e.g., `useSamChat.ts`)
- Utilities: `camelCase.ts` (e.g., `dealerEmail.ts`)

**Directories:**
- Feature/layer directories: `lowercase` plural when containing multiple files (e.g., `components`, `services`, `hooks`)
- Single concept: `lowercase` (e.g., `api`, `lib`, `data`)

**Variables/Functions:**
- Functions: `camelCase` (e.g., `chatWithSam`, `sendToMakeWebhook`, `getModelsForMake`)
- Constants: `camelCase` or `UPPER_SNAKE_CASE` for globals (e.g., `POPULAR_VEHICLES`, `MAX_MESSAGES`)
- React state: `camelCase` (e.g., `history`, `language`, `escalation`)
- TypeScript types: `PascalCase` (e.g., `Message`, `VehicleSubmission`, `ChatConversation`)

**Component Props:**
- Not extracted to separate types file; inline interfaces in component files

## Where to Add New Code

**New Feature:**
- Primary code: `src/components/[FeatureName].tsx` for UI components
- Business logic: `src/services/[serviceName].ts` if integrating external service
- Hooks: `src/hooks/use[FeatureName].ts` if managing complex state
- Tests: Create `src/components/[FeatureName].test.tsx` (no test infrastructure yet)

**New Component/Module:**
- Page component: `src/components/[PageName].tsx`, add route to `src/App.tsx`
- Reusable UI component: `src/components/[ComponentName].tsx` (same directory, no sub-folder)
- Service/integration: `src/services/[serviceName].ts`
- Hook: `src/hooks/use[HookName].ts`

**Utilities:**
- Shared helpers: `src/utils/[functionName].ts`
- Validation/parsing logic: `src/lib/[functionName].ts` for more complex logic
- Constants/data: `src/data/[dataName].ts`

**Serverless Functions:**
- Netlify functions: `netlify/functions/[functionName].ts`
- Vercel functions: `api/[functionName].ts`
- Both should follow same pattern: export default async handler(req, res)

## Special Directories

**dist/:**
- Purpose: Build output directory
- Generated: Yes (via `npm run build`)
- Committed: No (.gitignore)
- Contains: Vite production bundle

**node_modules/:**
- Purpose: Installed NPM dependencies
- Generated: Yes (via `npm install`)
- Committed: No (.gitignore)

**.planning/:**
- Purpose: GSD orchestrator planning documents
- Generated: Yes (via `/gsd:map-codebase` and `/gsd:plan-phase`)
- Committed: Yes (directory tracked, documents auto-generated)

**.env:**
- Purpose: Local environment variables (secrets)
- Generated: No (manually created)
- Committed: No (.gitignore)
- Contains: API keys, URLs, credentials

**.netlify/:**
- Purpose: Netlify build artifacts and configuration
- Generated: Yes (by Netlify during deploy)
- Committed: No (.gitignore)

## Import Path Organization

**Absolute imports:** None configured (using relative imports)

**Import order (observed pattern):**
```typescript
// 1. React and external libraries
import React, { useState, useRef } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { Loader2, Send } from 'lucide-react';

// 2. Internal components
import { Chat } from './components/Chat';
import { Navigation } from './components/Navigation';

// 3. Hooks
import { useSamChat } from '../hooks/useSamChat';

// 4. Services
import { sendMessageToOpenAI } from '../services/openai';
import { saveChatConversation } from '../services/supabase';

// 5. Types
import { Message } from '../types/chat';

// 6. Utilities/Data
import { getModelsForMake } from '../data/carModels';
```

**Path structure:**
- Relative paths with `../` to traverse up directories
- No path aliases (could be added to tsconfig for `@/` prefix)
- Deep nesting avoided (max 3 levels: src → layer → file)

## Multi-Step Form Structure

Both `HybridPage.tsx` and `VehicleForm.tsx` follow identical step structure:

```typescript
const steps = [
  { title: string, question: string, type: 'buttons' | 'text' | 'number' | 'dropdown' },
  { title: string, question: string, options?: string[], placeholder?: string }
  // ... more steps
]

interface FormData {
  brand: string;
  condition: string;
  model: string;
  trim: string;
  dealerships: string;
  contact: string;
  name: string;
  emailPhone: string;
  city: string;
  privacy: string;
}
```

Steps execute in order, with dynamic options populated via:
- `getModelsForMake(brand)` - filter models by manufacturer
- `getTrimsForModel(model)` - filter trims by model
- Quebec cities array - hardcoded in each component

---

*Structure analysis: 2026-01-31*
