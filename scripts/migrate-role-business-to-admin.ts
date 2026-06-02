/**
 * One-shot migration: rewrite `users/{uid}.role: 'business'` → `'admin'`.
 *
 * Context: as part of the company-admin dashboard work, the UserRole literal
 * 'business' was renamed to 'admin' across the codebase. This script catches
 * up existing Firestore docs so the rename can drop its backward-compat
 * shim (see `isAdminRole` in src/types/types.ts).
 *
 * Safe to run repeatedly — on a second run there are no docs left to update
 * and the script is a no-op.
 *
 * Run against an environment by setting the appropriate credentials:
 *
 *   # Production (use with caution; coordinate with mobile team first):
 *   FIREBASE_SERVICE_ACCOUNT_KEY="$(cat path/to/service-account.json)" \
 *     npx tsx scripts/migrate-role-business-to-admin.ts
 *
 *   # Emulator dry-run:
 *   FIRESTORE_EMULATOR_HOST=localhost:8080 \
 *   GCLOUD_PROJECT=demo-greenhabits \
 *     npx tsx scripts/migrate-role-business-to-admin.ts
 *
 * Requires `tsx` (or `ts-node`) installed locally:
 *   npm install --save-dev tsx
 */

import * as admin from 'firebase-admin';

const BATCH_SIZE = 400; // Firestore caps a batched write at 500.

export interface MigrationResult {
  scanned: number;
  updated: number;
  skipped: number;
}

/**
 * Pure migration function — exported for tests. Takes an Admin Firestore
 * instance, queries every users doc with role == 'business', and writes
 * role: 'admin' on each one in batches.
 */
export async function migrateRolesBusinessToAdmin(
  db: admin.firestore.Firestore,
): Promise<MigrationResult> {
  const snap = await db
    .collection('users')
    .where('role', '==', 'business')
    .get();

  const result: MigrationResult = {
    scanned: snap.size,
    updated: 0,
    skipped: 0,
  };

  if (snap.empty) return result;

  // Chunk into batches to respect the 500-op write limit.
  for (let i = 0; i < snap.docs.length; i += BATCH_SIZE) {
    const batch = db.batch();
    const slice = snap.docs.slice(i, i + BATCH_SIZE);

    for (const doc of slice) {
      batch.update(doc.ref, {
        role: 'admin',
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      result.updated++;
    }

    await batch.commit();
  }

  return result;
}

async function main(): Promise<void> {
  if (admin.apps.length === 0) {
    const key = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
    if (key) {
      admin.initializeApp({
        credential: admin.credential.cert(JSON.parse(key)),
      });
    } else {
      // Falls back to ADC; also works with FIRESTORE_EMULATOR_HOST + GCLOUD_PROJECT.
      admin.initializeApp();
    }
  }

  const db = admin.firestore();
  const target =
    process.env.FIRESTORE_EMULATOR_HOST ?? process.env.GCLOUD_PROJECT ?? 'default';

  console.log(`Running role migration against: ${target}`);
  const result = await migrateRolesBusinessToAdmin(db);
  console.log(
    `Migration complete. scanned=${result.scanned} updated=${result.updated} skipped=${result.skipped}`,
  );
}

// Only execute main() when run directly, not when imported by tests.
if (require.main === module) {
  main().catch((err) => {
    console.error('Migration failed:', err);
    process.exit(1);
  });
}
