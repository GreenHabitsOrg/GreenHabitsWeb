import { userService } from '@/lib/services/user-service';
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

jest.mock('firebase/firestore', () => {
  const actualFirestore = jest.requireActual('firebase/firestore');
  return {
    ...actualFirestore,
    getFirestore: jest.fn(() => ({})),
    doc: jest.fn(),
    setDoc: jest.fn(),
    getDoc: jest.fn(),
    updateDoc: jest.fn(),
    collection: jest.fn(),
    query: jest.fn(),
    where: jest.fn(),
    getDocs: jest.fn(),
    Timestamp: {
      now: jest.fn(() => ({ toMillis: () => 1000 })),
      fromDate: jest.fn((date) => ({ toMillis: () => date.getTime() }))
    }
  };
});

jest.mock('@/lib/firebase', () => ({
  db: {},
}));

describe('User Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getUserProfile', () => {
    it('returns null if user does not exist', async () => {
      (getDoc as jest.Mock).mockResolvedValue({ exists: () => false });
      
      const profile = await userService.getUserProfile('non-existent-uid');
      expect(profile).toBeNull();
    });

    it('returns the profile data if it exists', async () => {
      const mockProfile = { displayName: 'John Doe', role: 'user' };
      (getDoc as jest.Mock).mockResolvedValue({ 
        exists: () => true, 
        data: () => mockProfile 
      });

      const profile = await userService.getUserProfile('existing-uid');
      expect(profile).toEqual(mockProfile);
    });
  });

  describe('updateUserProfile', () => {
    it('calls updateDoc with correct arguments', async () => {
      (doc as jest.Mock).mockImplementation((db, path, id) => `mock-doc-${path}-${id}`);
      (updateDoc as jest.Mock).mockResolvedValue(undefined);

      await userService.updateUserProfile('user123', {
        displayName: 'New Name',
      });

      expect(updateDoc).toHaveBeenCalledWith('mock-doc-users-user123', {
        displayName: 'New Name',
        updatedAt: expect.any(Object),
      });
    });
  });
});
