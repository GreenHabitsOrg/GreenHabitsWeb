/**
 * Demo seed for the company-admin dashboard (Paris competition).
 *
 * Writes CLEAN data — no copy-paste whitespace in keys or values, which is
 * what kept breaking manual Firestore-console entry (a stray " aggregateStats"
 * leading space made every KPI card render 0; a trailing "\n" on users.role
 * broke the business-view routing).
 *
 * It does three things, all idempotent (safe to re-run — it overwrites):
 *   1. companies/greenhabits           → fresh aggregateStats map (full overwrite)
 *   2. users/{ADMIN_UID}               → role + companyId (merge, keeps the profile)
 *   3. validation_jobs/seed-job-{n}    → a few clean validated jobs for the feed
 *
 * Run it with the same credentials you used for the role migration:
 *
 *   # Real project (service-account JSON in an env var):
 *   FIREBASE_SERVICE_ACCOUNT_KEY="$(cat path/to/service-account.json)" \
 *     npx tsx scripts/seed-demo.ts
 *
 *   # ...or with ADC / GOOGLE_APPLICATION_CREDENTIALS pointing at the key file.
 *   # ...or against the emulator:
 *   FIRESTORE_EMULATOR_HOST=localhost:8080 GCLOUD_PROJECT=greenhabits-627a4 \
 *     npx tsx scripts/seed-demo.ts
 *
 * Requires tsx (or ts-node): npm install --save-dev tsx
 */

import * as admin from 'firebase-admin';

// ─── Edit these if your demo identifiers differ ──────────────────────────
const COMPANY_ID = 'greenhabits';
const ADMIN_UID = 'Xg4OQ4UCzMMSDZHd120zMCGvKMf1';
const ADMIN_ROLE = 'business'; // 'business' or 'admin' — both pass isAdminRole()

// The canonical 7 camelCase keys the dashboard reads. The first four drive the
// StatCards; the rest are kept for parity with the plan / future cards.
const AGGREGATE_STATS = {
  totalCO2Saved: 47.5,
  totalPointsEarned: 850,
  totalHabitsCompleted: 23,
  activeEmployees: 4,
  co2PerEmployee: 11.9,
  monthlyCostSavings: 120,
  totalCostSavings: 480,
};

// Clean validated jobs for the live activity feed. Newest first; finalizedAt is
// staggered so ordering is visible. The feed query needs companyId + status +
// finalizedAt, and only motion-style jobs carry pointsEarned today.
const SEED_JOBS = [
  { type: 'walking', taskDescription: 'Cycled to work', co2SavedKg: 2.3, pointsEarned: 15, userDisplayName: 'Alex B', minutesAgo: 1 },
  { type: 'walking', taskDescription: 'Walked instead of drove', co2SavedKg: 1.1, pointsEarned: 10, userDisplayName: 'Maria P', minutesAgo: 7 },
  { type: 'walking', taskDescription: 'Took the train', co2SavedKg: 4.8, pointsEarned: 25, userDisplayName: 'Dan R', minutesAgo: 20 },
];

export interface SeedResult {
  company: string;
  adminUid: string;
  jobsWritten: number;
}

export async function seedDemo(
  db: admin.firestore.Firestore,
): Promise<SeedResult> {
  // 1. Company aggregate doc — full overwrite removes any whitespace-keyed cruft.
  await db.collection('companies').doc(COMPANY_ID).set({
    aggregateStats: AGGREGATE_STATS,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  // 2. Admin user — merge so we only touch routing fields, not the profile.
  await db.collection('users').doc(ADMIN_UID).set(
    {
      role: ADMIN_ROLE,
      companyId: COMPANY_ID,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true },
  );

  // 3. Validation jobs — deterministic IDs so re-runs overwrite, never duplicate.
  const now = Date.now();
  let jobsWritten = 0;
  for (let i = 0; i < SEED_JOBS.length; i++) {
    const j = SEED_JOBS[i];
    const finalizedAt = admin.firestore.Timestamp.fromMillis(
      now - j.minutesAgo * 60_000,
    );
    await db.collection('validation_jobs').doc(`seed-job-${i + 1}`).set({
      userId: ADMIN_UID,
      companyId: COMPANY_ID,
      status: 'validated',
      type: j.type,
      taskDescription: j.taskDescription,
      co2SavedKg: j.co2SavedKg,
      pointsEarned: j.pointsEarned,
      userDisplayName: j.userDisplayName,
      finalizedAt,
      createdAt: finalizedAt,
    });
    jobsWritten++;
  }

  return { company: COMPANY_ID, adminUid: ADMIN_UID, jobsWritten };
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

  console.log(`Seeding demo data against: ${target}`);
  const result = await seedDemo(db);
  console.log(
    `Seed complete. company=${result.company} adminUid=${result.adminUid} jobsWritten=${result.jobsWritten}`,
  );
  console.log('Open /dashboard as the admin — 4 cards should be non-zero and the feed should list the seed jobs.');
}

if (require.main === module) {
  main().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}
