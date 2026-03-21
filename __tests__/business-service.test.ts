import { businessService } from '@/lib/services/business-service';
import { db } from '@/lib/firebase';
import { doc, setDoc, updateDoc, collection, query, getDocs, getDoc } from 'firebase/firestore';

jest.mock('firebase/firestore', () => {
  const actualFirestore = jest.requireActual('firebase/firestore');
  return {
    ...actualFirestore,
    getFirestore: jest.fn(() => ({})),
    doc: jest.fn((db, path, id) => `mock-doc-${path}-${id}`),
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

describe('Business Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createBusiness', () => {
    it('creates a business profile and updates user profile', async () => {
      (setDoc as jest.Mock).mockResolvedValue(undefined);
      (updateDoc as jest.Mock).mockResolvedValue(undefined);

      await businessService.createBusiness('user123', {
        companyName: 'Acme Corp',
        companyEmail: 'contact@acme.com',
        industry: 'Tech'
      });

      expect(setDoc).toHaveBeenCalledWith('mock-doc-businesses-user123', expect.objectContaining({
        companyName: 'Acme Corp',
        adminId: 'user123',
      }));

      expect(updateDoc).toHaveBeenCalledWith('mock-doc-users-user123', {
        businessId: 'user123',
        role: 'business',
      });
    });
  });

  describe('getBusinessEmployees', () => {
    it('returns an array of employees linked to the business', async () => {
      const mockDocs = [
        { data: () => ({ email: 'emp1@acme.com' }) },
        { data: () => ({ email: 'emp2@acme.com' }) },
      ];
      (collection as jest.Mock).mockReturnValue('mock-collection-ref');
      (query as jest.Mock).mockReturnValue('mock-query');
      (getDocs as jest.Mock).mockResolvedValue({ docs: mockDocs, forEach: (cb: any) => mockDocs.forEach(cb) });

      const employees = await businessService.getBusinessEmployees('biz123');

      expect(employees).toHaveLength(2);
      expect(employees[0].email).toBe('emp1@acme.com');
    });
  });
});
