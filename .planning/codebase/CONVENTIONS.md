# Coding Conventions

**Analysis Date:** 2026-01-31

## Naming Patterns

**Files:**
- React components: PascalCase (e.g., `Chat.tsx`, `ChatMessage.tsx`, `VehicleForm.tsx`)
- Services/utilities: camelCase (e.g., `sam.ts`, `openai.ts`, `useSamChat.ts`)
- Types: camelCase (e.g., `chat.ts`)
- Hooks: `useXXX` pattern (e.g., `useSamChat.ts`)

**Functions:**
- Async functions: camelCase (e.g., `samHandler`, `sendContactEmail`, `saveChatConversation`)
- React components: PascalCase (e.g., `Chat()`, `ChatMessage()`)
- Helper functions: camelCase with descriptive names (e.g., `extractVehicleProfile`, `pruneForTokens`, `cleanProfile`)

**Variables:**
- camelCase for all variables and constants (e.g., `isLoading`, `message`, `conversationHistory`)
- UPPERCASE_SNAKE_CASE for constants (e.g., `POPULAR_VEHICLES`, `MAX_MESSAGES`, `WELCOME_MESSAGES`)
- Prefix booleans with `is` or `has` (e.g., `isLoading`, `isUser`, `hasConversation`, `hasTrimsForModel`)

**Interfaces and Types:**
- PascalCase for interface/type names (e.g., `Message`, `ChatResponse`, `FormData`, `VehicleProfile`)
- Optional properties marked with `?` (e.g., `reason?: string`)
- Union types for role variations (e.g., `role: 'user' | 'assistant'`)

**Enums/Literals:**
- Languages use lowercase string literals: `'fr' | 'en'` (type `Language`)
- Status values use snake_case: `'in_progress'`, `'completed'`
- Privacy options use letter codes: `'A'`, `'B'` or full descriptive strings

## Code Style

**Formatting:**
- No Prettier config detected - standard ES2020+ formatting observed
- Indentation: 2 spaces (implicit from source files)
- Line breaks: One blank line between function declarations
- Object/array formatting: Multi-line when content exceeds readability

**Linting:**
- ESLint configured with TypeScript support (see `eslint.config.js`)
- Rules enabled:
  - React hooks: `react-hooks/rules-of-hooks` (recommended)
  - React refresh: `react-refresh/only-export-components` (warn level)
  - TypeScript: `@typescript-eslint` recommended rules
  - General JS: `@eslint/js` recommended rules
- Strict mode enabled: `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`

**TypeScript:**
- Strict mode enabled (`"strict": true`)
- Target: ES2020
- JSX: `react-jsx` (automatic JSX transform)
- Module resolution: `bundler` mode
- Path aliases: Not configured (use relative imports)

## Import Organization

**Order:**
1. React/external libraries (e.g., `import React`, `import { useState }`)
2. UI component libraries (e.g., `lucide-react` icons)
3. Local components (relative imports starting with `./`)
4. Services/APIs (relative imports from `../services`)
5. Custom hooks (relative imports from `../hooks`)
6. Types (relative imports from `../types`)
7. Data/utils (relative imports from `../data`, `../utils`)

**Path Aliases:**
- None configured - use explicit relative paths (e.g., `../services/openai`)

**Example from `Chat.tsx`:**
```typescript
import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, AlertCircle, Languages, Phone, Mail, X, UserRound, CheckCircle, Send, Loader2 } from 'lucide-react';
import { ChatMessage } from './ChatMessage';
import { Footer } from './Footer';
import { Message } from '../types/chat';
import { useSamChat } from '../hooks/useSamChat';
import { Language, CONTACT_INFO } from '../services/openai';
```

## Error Handling

**Patterns:**
- Try-catch blocks in async functions for promise rejection handling
- Error messages passed to state: `setError(err instanceof Error ? err.message : 'An error occurred')`
- Graceful fallback on missing config: `if (supabaseUrl && supabaseAnonKey) { ... } else { console.warn(...) }`
- Catch blocks suppress errors with empty try-catch: `try { ... } catch {}` (used for localStorage access)
- Console logging for debugging: `console.log()`, `console.error()`, `console.warn()`

**Example from `Chat.tsx`:**
```typescript
try {
  await send(content);
} catch (err) {
  setError(err instanceof Error ? err.message : 'An error occurred');
} finally {
  setIsLoading(false);
}
```

**Database errors:** Errors are caught but logged with warning level, not thrown (allows graceful degradation)
```typescript
saveChatConversation({...}).catch(err => console.warn('Failed to save chat:', err));
```

## Logging

**Framework:** Native `console` object (no logging library)

**Patterns:**
- Error logging: `console.error('message:', error)`
- Info logging: `console.log('message')` with context markers (emojis)
- Warning logging: `console.warn('message')`
- Verbose debug logging: Uses emoji prefixes for easy scanning (e.g., `🔍`, `👤`, `📋`, `✅`)

**Examples from `dealerEmail.ts`:**
```typescript
console.log('🔍 Starting extraction with history length:', history.length);
console.log('📋 Extracted from complete profile:', profile);
console.log('✅ Final cleaned profile:', finalProfile);
```

## Comments

**When to Comment:**
- Complex extraction logic with multiple strategies (see `dealerEmail.ts` - extract functions)
- Regex patterns that need explanation
- Business rules that are non-obvious
- TODO items are marked with clear descriptions

**JSDoc/TSDoc:**
- Not consistently used; only function parameters documented via TypeScript interfaces
- Function descriptions are implicit from context

**Example from `useSamChat.ts`:**
```typescript
// Parse special tags from AI response
const parseSpecialTags = useCallback((response: string, conversationHistory: Msg[], currentLanguage: Language, sessionConversationId: string): string => {
```

## Function Design

**Size:**
- Small to medium functions (most under 50 lines)
- Complex functions broken into sub-functions (see `extractVehicleProfile` which has nested strategies)
- Hooks typically 150-200 lines (e.g., `useSamChat`)

**Parameters:**
- Destructured props for React components (e.g., `{ message, language = 'fr' }`)
- Typed parameters with interfaces (e.g., `history: Message[]`, `language: Language`)
- Default parameters used (e.g., `language = 'fr'`)

**Return Values:**
- Explicit return types for functions: `Promise<string>`, `JSX.Element`, `void`
- Nullable returns handled with optional chaining
- State setters return void

**Example from `sam.ts`:**
```typescript
export async function samHandler(history: Message[], language: Language = 'fr'): Promise<string> {
  try {
    const assistant = await chatWithSam(history, language);
    return assistant;
  } catch (err: any) {
    console.error(err);
    const errorMessage = language === 'en' ?
      "Sam is on sick leave 🤒" :
      "Sam est en congé de maladie 🤒";
    throw new Error(errorMessage);
  }
}
```

## Module Design

**Exports:**
- Named exports for components: `export function Chat() { ... }`
- Named exports for utilities: `export async function samHandler(...) { ... }`
- Default export only for main app: `export default App`
- Services export both types and functions

**Barrel Files:**
- Not used - direct imports from specific files

**Example structure:**
- Component file exports: `export function ChatMessage(...) { ... }`
- Service file exports: `export interface Message { ... }` + `export async function send(...) { ... }`

## Specific Code Patterns

**React Hook Usage:**
- `useState` for local component state
- `useCallback` for memoized callbacks with proper dependency arrays
- `useRef` for DOM element references
- `useEffect` for side effects with cleanup

**State Management:**
- Local component state via `useState` (no Redux/Zustand)
- Context NOT used despite multi-level prop passing
- Lifting state to custom hooks for reusability (e.g., `useSamChat`)

**Conditional Rendering:**
- Ternary operators for single conditions
- Logical AND (`&&`) for optional rendering
- Full if-blocks inside JSX for complex logic

**Example from `Chat.tsx`:**
```typescript
{!hasConversation ? (
  /* Initial view */
) : (
  /* Conversation view */
)}
```

**Language Support:**
- Inline ternary for translations: `language === 'en' ? 'English' : 'Français'`
- Centralized language strings in service files (e.g., `openai.ts` has COMPANY_INFO dictionary)
- Language state managed in hooks: `const [language, setLanguage] = useState<Language>('fr')`

**Special Tag Parsing:**
- Regex-based extraction of marked tags from AI responses
- Tags follow pattern: `[TAG_NAME: {key: value, ...}]`
- Multiple extraction strategies with fallbacks (see `dealerEmail.ts` strategy pattern)

---

*Convention analysis: 2026-01-31*
