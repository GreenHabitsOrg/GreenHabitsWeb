import { registerWithEmail, loginWithEmail, logout } from '@/lib/services/auth-service';
import { auth, db } from '@/lib/firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

jest.mock('firebase/auth', () => {
  const actualAuth = jest.requireActual('firebase/auth');
  return {
    ...actualAuth,
    getAuth: jest.fn(() => ({})),
    createUserWithEmailAndPassword: jest.fn(),
    signInWithEmailAndPassword: jest.fn(),
    signOut: jest.fn(),
    GoogleAuthProvider: class {},
    signInWithPopup: jest.fn(),
    onAuthStateChanged: jest.fn(),
  };
});

jest.mock('firebase/firestore', () => {
  const actualFirestore = jest.requireActual('firebase/firestore');
  return {
    ...actualFirestore,
    getFirestore: jest.fn(() => ({})),
    doc: jest.fn(),
    setDoc: jest.fn(),
    getDoc: jest.fn(),
    collection: jest.fn(),
    query: jest.fn(),
    where: jest.fn(),
    getDocs: jest.fn(),
  };
});

jest.mock('firebase/app', () => ({
  initializeApp: jest.fn(),
  getApps: jest.fn(() => []),
  getApp: jest.fn(),
}));

describe('Auth Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('registerWithEmail', () => {
    it('creates a user and sets default role', async () => {
      (createUserWithEmailAndPassword as jest.Mock).mockResolvedValue({
        user: { uid: 'test-uid', email: 'test@example.com' }
      });
      (doc as jest.Mock).mockImplementation((db, path, id) => `mock-doc-ref-${path}-${id}`);
      (setDoc as jest.Mock).mockResolvedValue(undefined);

      const result = await registerWithEmail('test@example.com', 'password123', 'Test User');

      expect(createUserWithEmailAndPassword).toHaveBeenCalledWith(auth, 'test@example.com', 'password123');
      expect(setDoc).toHaveBeenCalledWith('mock-doc-ref-users-test-uid', expect.objectContaining({
        email: 'test@example.com',
        displayName: 'Test User',
        role: 'user',
        isActive: true,
      }));
      expect(result.uid).toBe('test-uid');
    });

    it('creates an employee with correct role', async () => {
      (createUserWithEmailAndPassword as jest.Mock).mockResolvedValue({
        user: { uid: 'emp-uid', email: 'emp@example.com' }
      });
      (doc as jest.Mock).mockImplementation((db, path, id) => `mock-doc-ref-${path}-${id}`);
      (setDoc as jest.Mock).mockResolvedValue(undefined);

      const result = await registerWithEmail('emp@example.com', 'password123', 'Emp User', 'employee');

      expect(setDoc).toHaveBeenCalledWith('mock-doc-ref-users-emp-uid', expect.objectContaining({
        role: 'employee',
      }));
    });
  });

  describe('loginWithEmail', () => {
    it('signs in successfully', async () => {
      (signInWithEmailAndPassword as jest.Mock).mockResolvedValue({
        user: { uid: 'test-uid' }
      });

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
