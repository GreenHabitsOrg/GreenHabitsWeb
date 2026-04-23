import {
  getFirstOfMonth,
  getEndOfMonth,
  getPrevMonthStart,
  getPrevMonthEnd,
} from '@/lib/utils/date-helpers';

describe('date-helpers', () => {
  describe('getFirstOfMonth', () => {
    it('returns YYYY-MM-01 format', () => {
      const result = getFirstOfMonth();
      expect(result).toMatch(/^\d{4}-\d{2}-01$/);
    });

    it('matches current month', () => {
      const today = new Date();
      const expected = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`;
      expect(getFirstOfMonth()).toBe(expected);
    });
  });

  describe('getEndOfMonth', () => {
    it('returns a valid YYYY-MM-DD format', () => {
      const result = getEndOfMonth();
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it('returns the correct last day of the month', () => {
      const today = new Date();
      const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
      const expected = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${lastDay}`;
      expect(getEndOfMonth()).toBe(expected);
    });
  });

  describe('getPrevMonthStart', () => {
    it('returns the 1st day of the previous month', () => {
      const result = getPrevMonthStart();
      expect(result).toMatch(/^\d{4}-\d{2}-01$/);
    });

    it('handles January correctly (rolls back to prior year)', () => {
      const realDate = Date;
      const mockDate = new Date(2026, 0, 15); // January 15, 2026
      jest.spyOn(global, 'Date').mockImplementation((...args: unknown[]) => {
        if (args.length === 0) return mockDate;
        // @ts-expect-error - overriding date constructor for tests
        return new realDate(...args);
      });

      const result = getPrevMonthStart();
      expect(result).toBe('2025-12-01');

      jest.restoreAllMocks();
    });
  });

  describe('getPrevMonthEnd', () => {
    it('returns a valid date string', () => {
      const result = getPrevMonthEnd();
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });
});
