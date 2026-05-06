# Configuration & Environment Changes Report

This report explains changes made to project-wide configuration files, security rules, and environment definitions.

## Scope

Included files:
1. `.claude/settings.json`
2. `.env.example`
3. `.nvmrc`
4. `eslint.config.mjs`
5. `firebase.json` & `firestore.indexes.json`
6. `firestore.rules`

---

## 1) `.claude/settings.json`
- **What changed**: Modified the automatic ESLint/Prettier hooks to resolve `eslint` locally from `node_modules/.bin/eslint` via a directory walk, rather than relying on a global `npx eslint` invocation.
- **Why**: Faster execution and avoids global version mismatches for the LLM agent's auto-linting pipeline.

## 2) `.env.example`
- **What changed**:
  - Prefixed all Firebase client keys with `NEXT_PUBLIC_`.
  - Added `NEXT_PUBLIC_FIREBASE_VAPID_KEY` for web push notifications.
  - Added a strict warning note about omitting the motion validation pipeline URL from the web repo.
- **Why**: Next.js requires the `NEXT_PUBLIC_` prefix to bundle environment variables into the client-side JavaScript. This replaces the old inline `<script>` injection approach.

## 3) `.nvmrc`
- **What changed**: Created file locking the Node version to `24.15.0`.
- **Why**: Ensures all developers and CI pipelines use the exact same Node engine to prevent subtle rendering or build differences.

## 4) `eslint.config.mjs`
- **What changed**: Added a global override for `scripts/**/*.js` turning off `@typescript-eslint/no-require-imports`.
- **Why**: The standalone migration scripts are plain Node.js CommonJS scripts (`require`) and should not be flagged by the TS linter which enforces ES Modules.

## 5) `firebase.json` & `firestore.indexes.json`
- **What changed**:
  - Updated `firebase.json` to reference a new `firestore.indexes.json` file.
  - Added composite indexes for `taskCompletions` (by `date`/`category`), `validation_jobs`, and `members`.
- **Why**: Complex queries in the dashboard (like sorting completions by date inside a date range, or querying active validation jobs) require explicit Firestore indexes to function.

## 6) `firestore.rules`
- **What changed**:
  - **Profile Protection**: `allow create` and `allow update` on `/users/{userId}` now explicitly validate `role` transitions and block `isPremium` mutations from the client.
  - **Tokens**: Added an owner-only rule for the new `deviceTokens` subcollection.
  - **Cross-device Sync (M8)**: Opened the `dailyTasks/{date}` subcollection for read/write by the owner, allowing the web and mobile apps to share the deterministic daily assignment.
  - **Validation Jobs**: Split the generic `allow read` into explicit `allow get` and `allow list`. The `list` rule requires a strict query-time `userId == uid` constraint.
- **Why**: Closes critical privilege escalation vectors (users giving themselves premium/admin roles) and supports the new cross-device consistency and push notification features securely.
