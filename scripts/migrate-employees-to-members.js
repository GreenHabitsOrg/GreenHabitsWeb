/**
 * M3 Migration: businesses/{id}/employees/{docId} → businesses/{id}/members/{uid}
 *
 * Run ONCE, then remove the legacy employees fallback from aggregation-service.ts
 * and business-service.ts.
 *
 * Usage:
 *   GOOGLE_APPLICATION_CREDENTIALS=./service-account.json node scripts/migrate-employees-to-members.js
 *
 * Dry-run mode:
 *   DRY_RUN=true node scripts/migrate-employees-to-members.js
 */

const { initializeApp, cert } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

const DRY_RUN = process.env.DRY_RUN === "true";

initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY ?? "{}")) });
const db = getFirestore();

async function migrate() {
  const businessesSnap = await db.collection("businesses").get();

  if (businessesSnap.empty) {
    console.log("No businesses found — nothing to migrate.");
    return;
  }

  let migrated = 0;
  let skipped = 0;
  let errors = 0;

  for (const bizDoc of businessesSnap.docs) {
    const businessId = bizDoc.id;
    const employeesSnap = await db.collection("businesses").doc(businessId).collection("employees").get();

    if (employeesSnap.empty) continue;

    for (const empDoc of employeesSnap.docs) {
      const data = empDoc.data();
      const uid = data.userId;

      if (!uid) {
        console.warn(`  SKIP: employees/${empDoc.id} in business ${businessId} has no userId field`);
        skipped++;
        continue;
      }

      const destRef = db.collection("businesses").doc(businessId).collection("members").doc(uid);

      try {
        const destSnap = await destRef.get();
        if (destSnap.exists) {
          console.log(`  EXISTS: businesses/${businessId}/members/${uid} — merging employee data`);
        } else {
          console.log(`  CREATE: businesses/${businessId}/members/${uid}`);
        }

        if (!DRY_RUN) {
          await destRef.set(
            {
              uid,
              email: data.email ?? null,
              displayName: data.displayName ?? null,
              role: "employee",
              status: data.isActive === false ? "inactive" : "active",
              joinedAt: data.joinedAt ?? null,
            },
            { merge: true }
          );
          await empDoc.ref.delete();
        }
        migrated++;
      } catch (err) {
        console.error(`  ERROR on ${businessId}/${uid}:`, err.message);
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
