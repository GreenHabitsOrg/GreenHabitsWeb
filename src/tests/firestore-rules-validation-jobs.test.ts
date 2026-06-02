/**
 * @jest-environment node
 */

/**
 * Firestore rules tests for the `validation_jobs/{jobId}` collection.
 *
 * Prerequisite: the Firestore emulator must be running on port 8080.
 *   firebase emulators:start --only firestore
 *
 * These tests are skipped automatically if the emulator is not reachable, so
 * they don't fail the unit-test suite in environments without it.
 */

import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
  RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import {
  doc,
  getDoc,
  setDoc,
  Firestore,
} from 'firebase/firestore';

const PROJECT_ID = 'greenhabits-rules-test';
const EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST ?? '127.0.0.1:8080';
const [host, portStr] = EMULATOR_HOST.split(':');
const emulatorPort = Number(portStr);

const ADMIN_UID = 'admin-user';
const OTHER_ADMIN_UID = 'other-admin-user';
const EMPLOYEE_UID = 'employee-user';
const BIZ_ID = 'biz-owned-by-admin';
const OTHER_BIZ_ID = 'biz-owned-by-other-admin';
const JOB_FOR_BIZ = 'job-for-biz';
const JOB_FOR_OTHER_BIZ = 'job-for-other-biz';
const JOB_NO_BIZ = 'job-no-business';

async function emulatorReachable(): Promise<boolean> {
  try {
    const res = await fetch(`http://${host}:${emulatorPort}/`);
    return res.status < 500;
  } catch {
    return false;
  }
}

let testEnv: RulesTestEnvironment | null = null;
let skipAll = false;

beforeAll(async () => {
  if (!(await emulatorReachable())) {
    skipAll = true;
    console.warn(
      `Firestore emulator not reachable at ${EMULATOR_HOST}; skipping validation_jobs rules tests.`,
    );
    return;
  }

  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      host,
      port: emulatorPort,
      rules: readFileSync(
        resolve(__dirname, '../../firestore.rules'),
        'utf8',
      ),
    },
  });

  // Seed data with security rules disabled so we can set whatever we want.
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore() as unknown as Firestore;

    await setDoc(doc(db, 'users', ADMIN_UID), {
      uid: ADMIN_UID,
      role: 'admin',
      companyId: BIZ_ID,
    });
    await setDoc(doc(db, 'users', OTHER_ADMIN_UID), {
      uid: OTHER_ADMIN_UID,
      role: 'admin',
      companyId: OTHER_BIZ_ID,
    });
    await setDoc(doc(db, 'users', EMPLOYEE_UID), {
      uid: EMPLOYEE_UID,
      role: 'employee',
      companyId: BIZ_ID,
    });

    await setDoc(doc(db, 'businesses', BIZ_ID), {
      ownerId: ADMIN_UID,
      companyName: 'TestCo',
    });
    await setDoc(doc(db, 'businesses', OTHER_BIZ_ID), {
      ownerId: OTHER_ADMIN_UID,
      companyName: 'OtherCo',
    });

    await setDoc(doc(db, 'validation_jobs', JOB_FOR_BIZ), {
      userId: EMPLOYEE_UID,
      companyId: BIZ_ID,
      status: 'validated',
      co2SavedKg: 1.2,
      pointsEarned: 10,
    });
    await setDoc(doc(db, 'validation_jobs', JOB_FOR_OTHER_BIZ), {
      userId: 'other-employee',
      companyId: OTHER_BIZ_ID,
      status: 'validated',
      co2SavedKg: 0.5,
      pointsEarned: 5,
    });
    await setDoc(doc(db, 'validation_jobs', JOB_NO_BIZ), {
      userId: 'b2c-user',
      companyId: null,
      status: 'validated',
      co2SavedKg: 0.1,
      pointsEarned: 1,
    });
  });
}, 30000);

afterAll(async () => {
  if (testEnv) {
    await testEnv.cleanup();
  }
});

describe('firestore.rules — validation_jobs', () => {
  test('employee (job owner) can read their own job', async () => {
    if (skipAll || !testEnv) return;
    const db = testEnv
      .authenticatedContext(EMPLOYEE_UID)
      .firestore() as unknown as Firestore;

    await assertSucceeds(getDoc(doc(db, 'validation_jobs', JOB_FOR_BIZ)));
  });

  test('business admin can read a job whose businessId matches', async () => {
    if (skipAll || !testEnv) return;
    const db = testEnv
      .authenticatedContext(ADMIN_UID)
      .firestore() as unknown as Firestore;

    await assertSucceeds(getDoc(doc(db, 'validation_jobs', JOB_FOR_BIZ)));
  });

  test('business admin is denied a job belonging to a different business', async () => {
    if (skipAll || !testEnv) return;
    const db = testEnv
      .authenticatedContext(ADMIN_UID)
      .firestore() as unknown as Firestore;

    await assertFails(
      getDoc(doc(db, 'validation_jobs', JOB_FOR_OTHER_BIZ)),
    );
  });

  test('business admin is denied a job with no businessId set', async () => {
    if (skipAll || !testEnv) return;
    const db = testEnv
      .authenticatedContext(ADMIN_UID)
      .firestore() as unknown as Firestore;

    await assertFails(getDoc(doc(db, 'validation_jobs', JOB_NO_BIZ)));
  });

  test('unauthenticated reads are denied', async () => {
    if (skipAll || !testEnv) return;
    const db = testEnv
      .unauthenticatedContext()
      .firestore() as unknown as Firestore;

    await assertFails(getDoc(doc(db, 'validation_jobs', JOB_FOR_BIZ)));
  });

  test('writes are always denied (even by the admin)', async () => {
    if (skipAll || !testEnv) return;
    const db = testEnv
      .authenticatedContext(ADMIN_UID)
      .firestore() as unknown as Firestore;

    await assertFails(
      setDoc(doc(db, 'validation_jobs', 'new-job'), {
        userId: ADMIN_UID,
        businessId: BIZ_ID,
        status: 'queued',
      }),
    );
  });
});
