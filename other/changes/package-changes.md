# Package Changes Report

This report explains the modifications to `package.json` and the lockfile in `GreenHabitsWeb`.

## What changed

1. **Engine and Package Manager Locking**
   - Added `"packageManager": "npm@11.12.1"`.
   - Added `"engines": { "node": "24.15.0", "npm": "11.12.1" }`.

2. **Dependency Upgrades**
   - Upgraded `firebase-admin` from `^10.1.0` to `^13.0.0`.
   - Upgraded `next` from `^16.2.1` to `16.2.4`.
   - Upgraded `eslint-config-next` to `16.2.4`.
   - Upgraded `firebase-tools` from `^1.2.0` to `^15.0.0`.

3. **Dependency Removals**
   - Removed `ts-jest` from `devDependencies`.

## Why

- **Node/NPM Locking:** Ensures deterministic builds and prevents developers from experiencing local drift by enforcing Node 24.15.0 and npm 11.12.1 (synchronized with `.nvmrc`).
- **Firebase Admin:** Required modernization. The v10 namespace approach is obsolete, and v13 supports the new modular imports and modern App Check/Auth features.
- **Next.js Bump:** Minor version sync to 16.2.4 for stability.
- **Firebase Tools:** Drastic upgrade to v15 to support modern `firebase.json` formats (like `firestore.indexes.json`).
- **ts-jest:** Removed likely in favor of Next.js's built-in Jest SWC compiler, reducing config overhead and compilation times.

## Lockfile Changes

- The `package-lock.json` saw a massive diff (~7900 insertions) as a result of running `npm install` with the new versions and generating the updated tree for Node 24 + npm 11.
