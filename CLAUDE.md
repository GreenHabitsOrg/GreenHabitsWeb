# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

GreenHabitsWeb is the Next.js web platform for GreenHabits — a gamified sustainable living app. It serves as the marketing site, authentication surface, and workplace ESG dashboard for business users tracking Scope 1–3 emissions and employee eco-habit contributions.

## Tech Stack

- **Framework**: Next.js 16.x App Router, React 19, TypeScript 5
- **Styling/UI**: Tailwind CSS v4, `next-themes`, shadcn/ui + Radix UI, Lucide icons
- **Data/Auth**: Firebase client SDK (`firebase`) + Firebase Admin SDK (`firebase-admin`), Firestore
- **Forms/Validation**: React Hook Form + Zod
- **Charts/UX**: Recharts, Framer Motion, Sonner toasts, canvas-confetti, jsPDF
- **Testing/Linting**: Jest + Testing Library + ts-jest, ESLint 9 + eslint-config-next

## Development Commands

```bash
npm run dev       # Start dev server at http://localhost:3000
npm run build     # Build production assets
npm start         # Start production server (requires build)
npm run lint      # Run ESLint
npm run test      # Run all Jest tests
npx jest src/tests/foo.test.ts   # Run a single test file
```

## Environment Setup

Copy `.env.example` to `.env`. Do **not** prefix Firebase client vars with `NEXT_PUBLIC_` — they are injected at runtime via `window.__ENV__` (see below). For server-side (API routes), set `FIREBASE_SERVICE_ACCOUNT_KEY` as a JSON string, or rely on GCP Application Default Credentials.

## Architecture

### Runtime Firebase Config Injection

This project uses a bespoke pattern to avoid baking Firebase keys into static JS bundles. `src/app/layout.tsx` (a Server Component) injects env vars into `window.__ENV__` via an inline `<script>` tag at page init. `src/lib/firebase.ts` reads from `window.__ENV__` on the client and from `process.env` in SSR contexts. **Never add `NEXT_PUBLIC_` prefixes to Firebase vars** — they would end up in the bundle.

### Server / Client Boundary

- `src/lib/firebase-admin.ts` — server-only (imports `"server-only"`). Use only in API routes or Server Actions. Provides `getAdminAuth()` and `getAdminDb()`, which bypass Firestore security rules.
- `src/lib/firebase.ts` — client-safe. Exports `auth` and `db` for use in components and client services.

### Auth & Authorization Pattern

All API routes follow this pattern:
1. `verifyFirebaseToken(req)` — verifies the `Authorization: Bearer <token>` header using Firebase Admin, returns `uid` or `null`
2. `verifyBusinessAccess / verifyBusinessAdmin / verifyBusinessMembership` (from `authorization-service.ts`) — server-side Firestore checks for business-scoped endpoints

Client auth state is managed via `AuthContext` (`src/lib/context/auth-context.tsx`), consumed with the `useAuth()` hook. It exposes `user`, `userProfile`, `role`, and `loading`.

### Role-Based Dashboard Routing

`src/app/dashboard/layout.tsx` enforces role-based redirects client-side:
- `business` role → `/dashboard/workplace`
- `user` role → `/dashboard` (blocked from `/dashboard/workplace/*`)
- Unauthenticated → `/login`

Roles are typed as `'user' | 'employee' | 'business'` in `src/types/types.ts`.

### Service Layer

`src/lib/services/` contains all data access and business logic:
- `auth-service.ts` — Firebase Auth operations (client)
- `user-service.ts`, `user-client-service.ts` — Firestore user profile reads/writes
- `business-service.ts` — business profile operations
- `aggregation-service.ts` — server-side aggregation for the workplace dashboard
- `dashboard-service.ts`, `dashboard-mock-data.ts` — dashboard metrics (Firestore + mock fallback)
- `invite-service.ts` — business invite token flow
- `csv-export.ts`, `pdf-export.ts` — report generation utilities
- `authorization-service.ts` — server-side business membership checks (Admin SDK only)

### Testing

Tests live in `src/tests/` (decoupled from source files, not co-located). Jest is configured with `jest-environment-jsdom`, ts-jest, and the `@/` path alias. Tests mock Firebase modules directly.

## Engineering Rules

- Keep server/client boundaries explicit; add `"use client"` only when necessary.
- Reuse existing services and utilities before creating new abstractions.
- Preserve Firestore security rule assumptions when modifying data access paths — the rules in `firestore.rules` are intentionally strict.
- Run `npm run lint` and `npm run test` before considering any change complete.
- All shared types live in `src/types/types.ts` — keep them synchronized with the mobile app's Firestore document shapes.
