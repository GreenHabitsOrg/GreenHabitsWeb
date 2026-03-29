// Ensure fetch is available for Firebase auth module initialization
if (typeof global.fetch === 'undefined') {
  global.fetch = jest.fn() as unknown as typeof fetch;
}

import { registerWithEmail, loginWithEmail, logout } from '@/lib/services/auth-service';
import { auth } from '@/lib/firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

jest.mock('firebase/auth', () => ({
  getAuth: jest.fn(() => ({})),
  createUserWithEmailAndPassword: jest.fn(),
  signInWithEmailAndPassword: jest.fn(),
  signOut: jest.fn(),
  updateProfile: jest.fn().mockResolvedValue(undefined),
  GoogleAuthProvider: class {},
  signInWithPopup: jest.fn(),
  onAuthStateChanged: jest.fn(),
  setPersistence: jest.fn().mockResolvedValue(undefined),
  browserLocalPersistence: {},
}));

jest.mock('firebase/firestore', () => ({
  getFirestore: jest.fn(() => ({})),
  doc: jest.fn(),
  setDoc: jest.fn(),
  getDoc: jest.fn(),
  updateDoc: jest.fn(),
  collection: jest.fn(),
  query: jest.fn(),
  where: jest.fn(),
  getDocs: jest.fn(),
  serverTimestamp: jest.fn(() => 'mock-timestamp'),
  Timestamp: {
    now: jest.fn(() => ({ toMillis: () => 1000 })),
  },
}));

jest.mock('firebase/app', () => ({
  initializeApp: jest.fn(),
  getApps: jest.fn(() => []),
  getApp: jest.fn(),
}));

describe('Auth Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Mock getDoc to return null profile (triggers creation path)
    (getDoc as jest.Mock).mockResolvedValue({ exists: () => false });
  });

  describe('registerWithEmail', () => {
    it('creates a user and sets default role', async () => {
      const mockUser = { uid: 'test-uid', email: 'test@example.com', displayName: null, photoURL: null };
      (createUserWithEmailAndPassword as jest.Mock).mockResolvedValue({ user: mockUser });
      (doc as jest.Mock).mockImplementation((...args: unknown[]) => `mock-doc-ref-${args.slice(1).join('-')}`);
      (setDoc as jest.Mock).mockResolvedValue(undefined);

      const result = await registerWithEmail('test@example.com', 'password123', 'Test User');

      expect(createUserWithEmailAndPassword).toHaveBeenCalledWith(auth, 'test@example.com', 'password123');
      expect(updateProfile).toHaveBeenCalledWith(mockUser, { displayName: 'Test User' });
      expect(setDoc).toHaveBeenCalledWith('mock-doc-ref-users-test-uid', expect.objectContaining({
        email: 'test@example.com',
        displayName: 'Test User',
        role: 'user',
      }));
      expect(result.uid).toBe('test-uid');
    });

    it('creates an employee with correct role', async () => {
      const mockUser = { uid: 'emp-uid', email: 'emp@example.com', displayName: null, photoURL: null };
      (createUserWithEmailAndPassword as jest.Mock).mockResolvedValue({ user: mockUser });
      (doc as jest.Mock).mockImplementation((...args: unknown[]) => `mock-doc-ref-${args.slice(1).join('-')}`);
      (setDoc as jest.Mock).mockResolvedValue(undefined);

      await registerWithEmail('emp@example.com', 'password123', 'Emp User', 'employee');

      expect(setDoc).toHaveBeenCalledWith('mock-doc-ref-users-emp-uid', expect.objectContaining({
        role: 'employee',
      }));
    });
  });

  describe('loginWithEmail', () => {
    it('signs in successfully and syncs profile', async () => {
      const mockUser = { uid: 'test-uid', email: 'test@example.com', displayName: 'Test', photoURL: null };
      (signInWithEmailAndPassword as jest.Mock).mockResolvedValue({ user: mockUser });
      // Mock getUserProfile returning null -> will create profile
      (getDoc as jest.Mock).mockResolvedValue({ exists: () => false });
      (doc as jest.Mock).mockImplementation((...args: unknown[]) => `mock-doc-ref-${args.slice(1).join('-')}`);
      (setDoc as jest.Mock).mockResolvedValue(undefined);

      const result = await loginWithEmail('test@example.com', 'password123');

      expect(signInWithEmailAndPassword).toHaveBeenCalledWith(auth, 'test@example.com', 'password123');
      expect(result.uid).toBe('test-uid');
    });
  });

  describe('logout', () => {
    it('calls signOut', async () => {
      (signOut as jest.Mock).mockResolvedValue(undefined);
      await logout();
      expect(signOut).toHaveBeenCalledWith(auth);
    });
  });
});
