# GreenHabitsWeb — Claude Code Instructions

## Project Overview

Marketing, landing, and dashboard platform for **GreenHabits** — an app that gamifies sustainable living. Businesses use the dashboard to track ESG scores, Scope 1–3 emissions, and employee habit contributions.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (strict) |
| Backend | Firebase Auth + Firestore |
| Styling | Tailwind CSS v4 + CSS modules |
| UI Components | shadcn/ui + Radix UI |
| Forms/Validation | React Hook Form + Zod |
| Icons | Lucide React |
| Testing | Jest |

## Project Structure

```
src/
  app/                   # Next.js App Router — pages, layouts, API routes
    api/                 # Server-only API endpoints with Firebase token auth
    dashboard/           # Protected routes requiring Firebase Auth
  components/
    ui/                  # shadcn/ui primitives
    layout/              # Page-level layout components
    dashboard/           # Dashboard-specific components
    showcase/            # Landing/marketing components
  lib/
    context/             # React Context providers
    services/            # Firebase data layer and business logic
    utils/               # Helpers: date-helpers, token validators
    validators/          # Zod schemas
    firebase.ts          # Client-side Firebase initialization
    firebase-admin.ts    # Server-side Firebase Admin SDK
  tests/                 # Jest suites (decoupled from src)
  types/                 # Shared TypeScript types
firestore.rules          # Firestore security rules
```

## Critical Architecture: Runtime Env Injection

**Do not use `NEXT_PUBLIC_` prefix** for Firebase config vars. The app injects them at runtime via a server layout component — this prevents keys from being baked into static JS bundles.

- `.env` file uses bare names: `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, etc.
- Server layout reads them server-side and passes to a client bootstrap component
- Never move Firebase keys to `NEXT_PUBLIC_*` — this would expose them in build output

## Development Commands

```bash
npm run dev    # Dev server at http://localhost:3000
npm run build  # Production build
npm start      # Serve production build
npm run lint   # ESLint
npm run test   # Jest
```

## Conventions

- **No comments** unless the WHY is non-obvious (hidden constraint, workaround, surprising invariant)
- **TypeScript strict** — no `any`, prefer explicit types over inference on public APIs
- **Tests live in `src/tests/`** — not co-located with components
- **Zod schemas** are the source of truth for validation; derive TS types from them with `z.infer<>`
- **Server Components by default** — only add `"use client"` when browser APIs or hooks are needed
- **Firestore access** must go through `src/lib/services/` — no direct Firestore calls from components

## Active Hooks (auto-run on file saves)

| Hook | What it does |
|---|---|
| PreToolUse (Write/Edit) | Blocks writes containing secrets/API keys |
| PostToolUse — Prettier | Auto-formats saved files |
| PostToolUse — tsc | Type-checks on every TS/TSX edit (first 20 errors) |
| PostToolUse — ESLint | Lints JS/TS files (first 30 issues) |
| PostToolUse — Jest | Runs test file automatically if a `.test.ts` file is edited |
| PostToolUse — npm audit | Blocks on HIGH/CRITICAL vulnerabilities if package files change |
| PostToolUse — TDD check | Runs matching test file when a non-test JS/TS file is saved |
| Stop | Desktop notification when Claude finishes a task |

## Available Agents

Invoke via natural language — Claude picks the right agent automatically:

- **backend-architect** — API design, Firebase schema, microservices tradeoffs
- **code-architect** — Plan new features before implementing (multi-module changes)
- **code-explorer** — Deep analysis of existing code flows and architecture
- **code-reviewer-pro** — PR reviews, security-focused or architecture-level review
- **react-pro-engineer** — React components, hooks, state management, performance
- **security-auditor** — Auth flows, Firestore rules, API security, dependency CVEs
- **systematic-debugger** — Complex bug investigation, race conditions, regressions
- **test-automator** — Jest suite design, coverage improvement, E2E strategy

## Available Skills (invoke with `/skill-name`)

- `/graphify` — Convert any input (code, docs) to a knowledge graph
- `/frontend-design` — Generate production-grade UI components with high design quality
- `/find-docs` — Fetch current library docs (wraps Context7 MCP)

## MCP Servers

- **Context7** — Fetches live library docs. Used automatically when you ask about any framework/library.
- **Firebase MCP** — Direct Firebase project management: Firestore CRUD, Auth, Functions logs, Storage, deploy.

## Security Practices

- Security headers configured in `next.config.ts` (HSTS, CSP, X-Frame-Options)
- All API routes validate Firebase ID tokens server-side before processing
- `firestore.rules` is locked down — review it before adding new collections
- Never commit `.env` — it is gitignored
