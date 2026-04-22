// Ensure fetch is available for Firebase auth module initialization
if (typeof global.fetch === 'undefined') {
  global.fetch = jest.fn() as unknown as typeof fetch;
}

import { registerWithEmail, loginWithEmail, logout } from '@/lib/services/auth-service';
import { auth } from '@/lib/firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';

jest.mock('@/lib/firebase', () => ({
  auth: {},
  db: {},
}));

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

jest.mock('firebase/app', () => ({
  initializeApp: jest.fn(),
  getApps: jest.fn(() => []),
  getApp: jest.fn(),
}));

import { userService } from '@/lib/services/user-client-service';

jest.mock('@/lib/services/user-client-service', () => ({
  userService: {
    getUserProfile: jest.fn(),
    createUserProfile: jest.fn().mockResolvedValue(undefined),
    updateUserProfile: jest.fn().mockResolvedValue(undefined),
  }
}));

describe('Auth Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Default: user does not exist
    (userService.getUserProfile as jest.Mock).mockResolvedValue(null);
  });

  describe('registerWithEmail', () => {
    it('creates a user and sets default role', async () => {
      const mockUser = { uid: 'test-uid', email: 'test@example.com', displayName: null, photoURL: null };
      (createUserWithEmailAndPassword as jest.Mock).mockResolvedValue({ user: mockUser });

      const result = await registerWithEmail('test@example.com', 'password123', 'Test User');

      expect(createUserWithEmailAndPassword).toHaveBeenCalledWith(auth, 'test@example.com', 'password123');
      expect(updateProfile).toHaveBeenCalledWith(mockUser, { displayName: 'Test User' });
      expect(userService.createUserProfile).toHaveBeenCalledWith(
        'test-uid',
        expect.objectContaining({
          email: 'test@example.com',
          displayName: 'Test User',
          role: 'user',
        })
      );
      expect(result.uid).toBe('test-uid');
    });

    it('creates an employee with correct role', async () => {
      const mockUser = { uid: 'emp-uid', email: 'emp@example.com', displayName: null, photoURL: null };
      (createUserWithEmailAndPassword as jest.Mock).mockResolvedValue({ user: mockUser });

      await registerWithEmail('emp@example.com', 'password123', 'Emp User', 'employee');

      expect(userService.createUserProfile).toHaveBeenCalledWith(
        'emp-uid',
        expect.objectContaining({ role: 'employee' })
      );
    });
  });

  describe('loginWithEmail', () => {
    it('signs in successfully and syncs profile', async () => {
      const mockUser = { uid: 'test-uid', email: 'test@example.com', displayName: 'Test', photoURL: null };
      (signInWithEmailAndPassword as jest.Mock).mockResolvedValue({ user: mockUser });
      // getUserProfile returns null → triggers create path
      (userService.getUserProfile as jest.Mock).mockResolvedValue(null);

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
