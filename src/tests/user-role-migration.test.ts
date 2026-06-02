/**
 * Emulator-backed test for scripts/migrate-role-business-to-admin.ts.
 *
 * Prerequisite: the Firestore emulator must be running on port 8080.
 *   firebase emulators:start --only firestore
 *
 * The test is skipped if the emulator is not reachable, so it doesn't fail
 * the unit-test suite in environments without it.
 */

import * as admin from 'firebase-admin';
import { migrateRolesBusinessToAdmin } from '../../scripts/migrate-role-business-to-admin';

const EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST ?? '127.0.0.1:8080';
const [host, portStr] = EMULATOR_HOST.split(':');

async function emulatorReachable(): Promise<boolean> {
  try {
    const res = await fetch(`http://${host}:${portStr}/`);
    return res.status < 500;
  } catch {
    return false;
  }
}

const PROJECT_ID = 'greenhabits-migration-test';

let db: admin.firestore.Firestore | null = null;
let skipAll = false;

beforeAll(async () => {
  if (!(await emulatorReachable())) {
    skipAll = true;
    console.warn(
      `Firestore emulator not reachable at ${EMULATOR_HOST}; skipping migration tests.`,
    );
    return;
  }

  // Make sure the Admin SDK targets the emulator.
  process.env.FIRESTORE_EMULATOR_HOST = EMULATOR_HOST;

  if (admin.apps.length === 0) {
    admin.initializeApp({ projectId: PROJECT_ID });
  }
  db = admin.firestore();
});

afterAll(async () => {
  if (admin.apps.length > 0) {
    await Promise.all(admin.apps.map((app) => app?.delete()));
  }
});

async function clearUsers(database: admin.firestore.Firestore): Promise<void> {
  const snap = await database.collection('users').get();
  const batch = database.batch();
  snap.docs.forEach((doc) => batch.delete(doc.ref));
  if (!snap.empty) await batch.commit();
}

describe('migrateRolesBusinessToAdmin', () => {
  beforeEach(async () => {
    if (skipAll || !db) return;
    await clearUsers(db);
  });

  test('rewrites every users doc with role == "business" to "admin"', async () => {
    if (skipAll || !db) return;

    await db.collection('users').doc('u1').set({ role: 'business' });
    await db.collection('users').doc('u2').set({ role: 'business' });
    await db.collection('users').doc('u3').set({ role: 'admin' });
    await db.collection('users').doc('u4').set({ role: 'employee' });
    await db.collection('users').doc('u5').set({ role: 'user' });

    const result = await migrateRolesBusinessToAdmin(db);

    expect(result.scanned).toBe(2);
    expect(result.updated).toBe(2);

    const u1 = await db.collection('users').doc('u1').get();
    const u2 = await db.collection('users').doc('u2').get();
    const u3 = await db.collection('users').doc('u3').get();
    const u4 = await db.collection('users').doc('u4').get();
    const u5 = await db.collection('users').doc('u5').get();

    expect(u1.data()?.role).toBe('admin');
    expect(u2.data()?.role).toBe('admin');
    expect(u3.data()?.role).toBe('admin'); // unchanged
    expect(u4.data()?.role).toBe('employee'); // unchanged
    expect(u5.data()?.role).toBe('user'); // unchanged
  });

  test('a second run is a no-op when there are no business users left', async () => {
    if (skipAll || !db) return;

    await db.collection('users').doc('u1').set({ role: 'admin' });
    await db.collection('users').doc('u2').set({ role: 'employee' });

    const result = await migrateRolesBusinessToAdmin(db);

    expect(result.scanned).toBe(0);
    expect(result.updated).toBe(0);
  });

  test('returns scanned=0 when the users collection is empty', async () => {
    if (skipAll || !db) return;

    const result = await migrateRolesBusinessToAdmin(db);

    expect(result.scanned).toBe(0);
    expect(result.updated).toBe(0);
  });
});
