# Troubleshooting & Diagnostics Guide

This repository contains tools and runbooks to quickly diagnose local build, configuration, or migration issues.

## 1. The Troubleshooting Runbook

If Next.js crashes, fails to build, or complains about missing modules, run this exact sequence before asking for help:

```bash
npm ci
npm run lint
timeout 30s npm run dev
```

### What this does:
1. `npm ci`: Obliterates your `node_modules` folder and reinstalls exactly what is defined in the `package-lock.json`. This fixes "local drift" where your machine has different versions than the team.
2. `npm run lint`: Validates your ESLint config and catches syntax/TypeScript structural errors without waiting for a full Next.js boot.
3. `timeout 30s npm run dev`: Attempts to boot the Turbopack dev server and safely kills it after 30 seconds. If it exits with code 124, your environment is healthy. If it crashes before 30 seconds, read the stack trace.

## 2. Baseline Diagnostics (`diagnostics/`)

The `diagnostics/` folder contains historical snapshots of the project's health (e.g., `baseline-2026-05-04.md`).

These baselines record the exact number of installed packages, the specific output of `npm audit`, and the expected warning messages during installation. If you are tracking down a dependency issue, compare your terminal output to the most recent baseline.

## 3. Migration Scripts (`scripts/`)

The `scripts/` folder contains standalone Node.js utilities for one-off Firebase data mutations.

Currently included:
- `migrate-companies-to-businesses.js`: Migrates the legacy H5 schema.
- `migrate-employees-to-members.js`: Migrates the legacy M3 schema.

### How to use scripts securely:
These scripts use the Firebase Admin SDK and require a Service Account key with production access.

1. Download your service account JSON from the Firebase Console.
2. Run the script in Dry-Run mode to see what it *would* do without destroying data:
   ```bash
   DRY_RUN=true FIREBASE_SERVICE_ACCOUNT_KEY='{"type":"service_account",...}' node scripts/migrate-employees-to-members.js
   ```
3. Once verified, run without `DRY_RUN=true` to execute the database transaction.
