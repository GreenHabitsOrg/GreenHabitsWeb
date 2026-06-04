/**
 * @jest-environment node
 */

/**
 * Firestore rules tests for the mobile B2C social + notifications surface.
 *
 * These guard against the regression where the dashboard-feature ruleset
 * rewrite locked `users` reads to owner-only and dropped the two-sided
 * friend/request writes, the cross-user social.friendsCount update, and the
 * deviceTokens block — breaking the mobile leaderboard, friends list, and push
 * token registration.
 *
 * Prerequisite: the Firestore emulator must be running on port 8080.
 *   firebase emulators:start --only firestore
 *
 * Skipped automatically if the emulator is not reachable.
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
  updateDoc,
  deleteDoc,
  Firestore,
} from 'firebase/firestore';

const PROJECT_ID = 'greenhabits-rules-b2c-test';
const EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST ?? '127.0.0.1:8080';
const [host, portStr] = EMULATOR_HOST.split(':');
const emulatorPort = Number(portStr);

// Three plain B2C users. A and B are (becoming) friends; C is unrelated.
const USER_A = 'user-a';
const USER_B = 'user-b';
const USER_C = 'user-c';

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
      `Firestore emulator not reachable at ${EMULATOR_HOST}; skipping B2C social rules tests.`,
    );
    return;
  }

  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      host,
      port: emulatorPort,
      rules: readFileSync(resolve(__dirname, '../../firestore.rules'), 'utf8'),
    },
  });

  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore() as unknown as Firestore;

    // B2C users have role 'user' (or none). social.friendsCount is the only
    // field a non-owner is allowed to mutate.
    await setDoc(doc(db, 'users', USER_A), {
      uid: USER_A,
      role: 'user',
      displayName: 'Alice',
      social: { friendsCount: 0 },
    });
    await setDoc(doc(db, 'users', USER_B), {
      uid: USER_B,
      role: 'user',
      displayName: 'Bob',
      social: { friendsCount: 0 },
    });
    await setDoc(doc(db, 'users', USER_C), {
      uid: USER_C,
      role: 'user',
      displayName: 'Carol',
      social: { friendsCount: 0 },
    });
  });
}, 30000);

afterAll(async () => {
  if (testEnv) {
    await testEnv.cleanup();
  }
});

describe('firestore.rules — B2C profile reads (leaderboard / friend search)', () => {
  test('an authenticated user can read ANOTHER user profile', async () => {
    if (skipAll || !testEnv) return;
    const db = testEnv
      .authenticatedContext(USER_B)
      .firestore() as unknown as Firestore;

    await assertSucceeds(getDoc(doc(db, 'users', USER_A)));
  });

  test('unauthenticated profile reads are denied', async () => {
    if (skipAll || !testEnv) return;
    const db = testEnv
      .unauthenticatedContext()
      .firestore() as unknown as Firestore;

    await assertFails(getDoc(doc(db, 'users', USER_A)));
  });
});

describe('firestore.rules — friends subcollection (two-sided writes)', () => {
  test('owner can write an entry in their own friends list', async () => {
    if (skipAll || !testEnv) return;
    const db = testEnv
      .authenticatedContext(USER_A)
      .firestore() as unknown as Firestore;

    await assertSucceeds(
      setDoc(doc(db, 'users', USER_A, 'friends', USER_B), { since: 1 }),
    );
  });

  test('the counterparty (friendId) can write into the owner friends list', async () => {
    if (skipAll || !testEnv) return;
    // B writes the doc keyed by B inside A's friends subcollection — this is
    // the "other side" of an accept/remove transaction.
    const db = testEnv
      .authenticatedContext(USER_B)
      .firestore() as unknown as Firestore;

    await assertSucceeds(
      setDoc(doc(db, 'users', USER_A, 'friends', USER_B), { since: 2 }),
    );
  });

  test('an unrelated user cannot write into someone else friends list', async () => {
    if (skipAll || !testEnv) return;
    // C is neither the owner (A) nor the friendId (B).
    const db = testEnv
      .authenticatedContext(USER_C)
      .firestore() as unknown as Firestore;

    await assertFails(
      setDoc(doc(db, 'users', USER_A, 'friends', USER_B), { since: 3 }),
    );
  });

  test('only the owner can read their own friends list', async () => {
    if (skipAll || !testEnv) return;
    const ownerDb = testEnv
      .authenticatedContext(USER_A)
      .firestore() as unknown as Firestore;
    const otherDb = testEnv
      .authenticatedContext(USER_C)
      .firestore() as unknown as Firestore;

    await assertSucceeds(getDoc(doc(ownerDb, 'users', USER_A, 'friends', USER_B)));
    await assertFails(getDoc(doc(otherDb, 'users', USER_A, 'friends', USER_B)));
  });
});

describe('firestore.rules — friend requests (cross-user create/delete)', () => {
  test('sender can deliver a request into the recipient inbox (friendRequestsReceived)', async () => {
    if (skipAll || !testEnv) return;
    // B (sender) creates a doc keyed by B in A's received inbox.
    const db = testEnv
      .authenticatedContext(USER_B)
      .firestore() as unknown as Firestore;

    await assertSucceeds(
      setDoc(doc(db, 'users', USER_A, 'friendRequestsReceived', USER_B), {
        at: 1,
      }),
    );
  });

  test('recipient can delete the senders sent-record (decline cleanup)', async () => {
    if (skipAll || !testEnv) return;
    // Seed a sent record on B's side keyed by recipient A.
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore() as unknown as Firestore;
      await setDoc(doc(db, 'users', USER_B, 'friendRequestsSent', USER_A), {
        at: 1,
      });
    });

    // A (the recipient) deletes B's sent record.
    const db = testEnv
      .authenticatedContext(USER_A)
      .firestore() as unknown as Firestore;

    await assertSucceeds(
      deleteDoc(doc(db, 'users', USER_B, 'friendRequestsSent', USER_A)),
    );
  });

  test('an unrelated user cannot write into a request inbox', async () => {
    if (skipAll || !testEnv) return;
    const db = testEnv
      .authenticatedContext(USER_C)
      .firestore() as unknown as Firestore;

    await assertFails(
      setDoc(doc(db, 'users', USER_A, 'friendRequestsReceived', USER_B), {
        at: 9,
      }),
    );
  });
});

describe('firestore.rules — cross-user social.friendsCount update', () => {
  test('a non-owner can update ONLY social.friendsCount on another user', async () => {
    if (skipAll || !testEnv) return;
    const db = testEnv
      .authenticatedContext(USER_B)
      .firestore() as unknown as Firestore;

    await assertSucceeds(
      updateDoc(doc(db, 'users', USER_A), { 'social.friendsCount': 1 }),
    );
  });

  test('a non-owner cannot change any other field on another user', async () => {
    if (skipAll || !testEnv) return;
    const db = testEnv
      .authenticatedContext(USER_B)
      .firestore() as unknown as Firestore;

    await assertFails(
      updateDoc(doc(db, 'users', USER_A), { displayName: 'Hacked' }),
    );
  });
});

describe('firestore.rules — deviceTokens (push notification bootstrap)', () => {
  test('owner can upsert their own device token', async () => {
    if (skipAll || !testEnv) return;
    const db = testEnv
      .authenticatedContext(USER_A)
      .firestore() as unknown as Firestore;

    await assertSucceeds(
      setDoc(
        doc(db, 'users', USER_A, 'deviceTokens', 'fcm-token-123'),
        { platform: 'ios', updatedAt: 1 },
        { merge: true },
      ),
    );
  });

  test('a user cannot write a device token under another user', async () => {
    if (skipAll || !testEnv) return;
    const db = testEnv
      .authenticatedContext(USER_B)
      .firestore() as unknown as Firestore;

    await assertFails(
      setDoc(doc(db, 'users', USER_A, 'deviceTokens', 'fcm-token-evil'), {
        platform: 'android',
      }),
    );
  });
});
