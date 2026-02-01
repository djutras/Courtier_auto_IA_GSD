# Technology Stack

**Analysis Date:** 2026-01-31

## Languages

**Primary:**
- TypeScript 5.5.3 - Frontend and serverless functions (React components, hooks, services)
- JavaScript/JSX - Configuration files, React components

**Secondary:**
- HTML/CSS - Markup and styling in React components

## Runtime

**Environment:**
- Node.js (version not pinned, inferred from package.json type: module)
- Browser runtime for client-side code (ES2020 target)

**Package Manager:**
- npm
- Lockfile: `package-lock.json` (present)

## Frameworks

**Core:**
- React 18.3.1 - UI framework for components
- React DOM 18.3.1 - React rendering
- React Router DOM 6.8.1 - Client-side routing

**Build/Dev:**
- Vite 5.4.2 - Frontend build tool and dev server
- Vite plugin for React 4.3.1 - React optimization for Vite

**Styling:**
- Tailwind CSS 3.4.1 - Utility-first CSS framework
- PostCSS 8.4.35 - CSS transformation
- Autoprefixer 10.4.18 - CSS vendor prefixing

**Linting/Type Checking:**
- ESLint 9.9.1 - JavaScript/TypeScript linting
- TypeScript ESLint 8.3.0 - TypeScript support for ESLint
- ESLint plugin React Hooks 5.1.0-rc.0 - React hooks lint rules
- ESLint plugin React Refresh 0.4.11 - React Refresh linting

**Icons:**
- Lucide React 0.344.0 - SVG icon library for React

## Key Dependencies

**Critical:**
- @supabase/supabase-js 2.84.0 - Supabase client for database and auth operations, used in `src/services/supabase.ts`
- openai 4.47.1 - OpenAI SDK, used via OpenRouter in `src/services/openai.ts` for Gemini API calls

**Infrastructure:**
- @netlify/functions 5.1.0 - Netlify serverless function types (used in `netlify/functions/send-email.ts`)
- @vercel/node 5.5.12 - Vercel deployment configuration (dual platform support)

## Configuration

**Environment:**
- `.env` file (not committed) - Contains API keys and URLs:
  - `VITE_OPENROUTER_API_KEY` - OpenRouter API key for Gemini model
  - `VITE_MAKE_WEBHOOK_URL` - Make.com webhook endpoint
  - `VITE_SUPABASE_URL` - Supabase project URL
  - `VITE_SUPABASE_ANON_KEY` - Supabase anonymous access key

**Runtime Environment:**
- Netlify environment variables (serverless):
  - `SENDGRID_API_KEY` - SendGrid email service authentication
  - `SENDGRID_FROM_EMAIL` - Sender email address
  - `SENDGRID_TO_EMAIL` - Default recipient email
  - `SUPABASE_ANON_KEY` - Database access key

**Build:**
- `vite.config.ts` - Vite build configuration with React plugin and optimization excludes
- `tsconfig.json` - TypeScript project references (delegated to app and node configs)
- `tsconfig.app.json` - App TypeScript compiler options (ES2020, strict mode, JSX)
- `tsconfig.node.json` - Node TypeScript compiler options (not examined)

## Platform Requirements

**Development:**
- Node.js (ES modules support)
- npm 6+ (handles package-lock.json)
- Browser with ES2020+ support

**Production/Deployment:**
- Netlify (primary platform):
  - Serverless functions via `netlify/functions/` directory
  - Static hosting for React app (dist folder)
  - Node bundler: esbuild
  - API routing via `/.netlify/functions/:splat` redirects

- Vercel (secondary/alternative):
  - `vercel.json` configuration present
  - Rewrites configured for SPA routing

---

*Stack analysis: 2026-01-31*
