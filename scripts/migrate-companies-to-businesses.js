/**
 * H5 Migration: companies/{companyId}/users/{userId} → businesses/{businessId}/members/{userId}
 *
 * Run ONCE against the project before deploying the updated Cloud Function.
 * Usage:
 *   GOOGLE_APPLICATION_CREDENTIALS=./service-account.json node scripts/migrate-companies-to-businesses.js
 *
 * What it does:
 *   1. Reads every document under companies/{id}/users/{uid}
 *   2. Merges the data into businesses/{id}/members/{uid} (preserving existing fields)
 *   3. Verifies the destination document exists
 *   4. Deletes the source document
 *
 * Dry-run mode (no writes/deletes):
 *   DRY_RUN=true node scripts/migrate-companies-to-businesses.js
 */

const { initializeApp, cert } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

const DRY_RUN = process.env.DRY_RUN === "true";

initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY ?? "{}")) });
const db = getFirestore();

async function migrate() {
  const companiesSnap = await db.collection("companies").get();

  if (companiesSnap.empty) {
    console.log("No documents found in companies/ — nothing to migrate.");
    return;
  }

  let migrated = 0;
  let skipped = 0;
  let errors = 0;

  for (const companyDoc of companiesSnap.docs) {
    const companyId = companyDoc.id;
    const usersSnap = await db.collection("companies").doc(companyId).collection("users").get();

    for (const userDoc of usersSnap.docs) {
      const userId = userDoc.id;
      const data = userDoc.data();
      const destRef = db.collection("businesses").doc(companyId).collection("members").doc(userId);

      try {
        const destSnap = await destRef.get();
        if (!destSnap.exists) {
          console.warn(`  SKIP: businesses/${companyId}/members/${userId} does not exist — user may not be linked to this business yet.`);
          skipped++;
          continue;
        }

        console.log(`  Migrating companies/${companyId}/users/${userId} → businesses/${companyId}/members/${userId}`);
        if (!DRY_RUN) {
          await destRef.set(data, { merge: true });
          await userDoc.ref.delete();
        }
        migrated++;
      } catch (err) {
        console.error(`  ERROR on ${companyId}/${userId}:`, err.message);
        errors++;
      }
    }
  }

  console.log(`\nDone. migrated=${migrated} skipped=${skipped} errors=${errors}${DRY_RUN ? " (DRY RUN — no writes performed)" : ""}`);
}

migrate().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
