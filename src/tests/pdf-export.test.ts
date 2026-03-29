/**
 * Tests for PDF export service.
 * Mocks jsPDF since it manipulates a canvas/document.
 */

jest.mock('jspdf', () => {
  return jest.fn().mockImplementation(() => ({
    setFontSize: jest.fn(),
    setFont: jest.fn(),
    setTextColor: jest.fn(),
    setDrawColor: jest.fn(),
    setFillColor: jest.fn(),
    text: jest.fn(),
    rect: jest.fn(),
    line: jest.fn(),
    setLineWidth: jest.fn(),
    addPage: jest.fn(),
    save: jest.fn(),
    internal: {
      pageSize: {
        getWidth: jest.fn(() => 210),
        getHeight: jest.fn(() => 297),
      },
    },
  }));
});

import {
  downloadUserSustainabilityPdf,
  downloadBusinessEsgPdf,
  type UserSustainabilityPdfInput,
  type BusinessEsgPdfInput,
} from '@/lib/services/pdf-export';

jest.mock('@/lib/firebase', () => ({
  db: {},
}));

const mockOverview = {
  totalCarbonFootprintTons: 120.5,
  renewableEnergyPercent: 65,
  overallEsgScore: 78,
  esgTrendPercent: 5.2,
  energy: { totalKwh: 50000, renewablePercent: 65, fossilPercent: 35, efficiencyInitiatives: 3 },
  waste: { totalWasteTons: 25, recyclingRatePercent: 80, hazardousWasteTons: 2 },
  water: { consumedM3: 8000, recycledM3: 2000, stressedAreaImpact: 'Low' },
  biodiversity: { landUseHectares: 10, ecosystemImpact: 'Minimal' },
  netZero: { currentTons: 120.5, targetTons: 50, targetYear: 2030 },
  alerts: [],
  scopeEmissions: [{ month: 'Jan', scope1: 10, scope2: 20, scope3: 30 }],
  source: 'mock' as const,
};

describe('pdf-export', () => {
  describe('downloadUserSustainabilityPdf', () => {
    const validInput: UserSustainabilityPdfInput = {
      displayName: 'John Doe',
      periodLabel: 'Jan 2026 - Mar 2026',
      entries: [
        { date: '2026-02-01', category: 'energy', task: 'LED Swap', co2SavedKg: 2.5, points: 10 },
        { date: '2026-02-15', category: 'transport', task: 'Bike to Work', co2SavedKg: 1.2, points: 5 },
      ],
    };

    it('does not throw with valid inputs', () => {
      expect(() => downloadUserSustainabilityPdf(validInput)).not.toThrow();
    });

    it('handles empty entries', () => {
      expect(() => downloadUserSustainabilityPdf({
        ...validInput,
        entries: [],
      })).not.toThrow();
    });
  });

  describe('downloadBusinessEsgPdf', () => {
    const validInput: BusinessEsgPdfInput = {
      companyName: 'Test Corp',
      periodLabel: 'Q1 2026',
      hideEmployeeIdentities: false,
      overview: mockOverview,
      entries: [
        { date: '2026-02-01', category: 'energy', task: 'LED Retrofit', label: 'Alice', co2SavedKg: 5, points: 20 },
      ],
    };

    it('does not throw with valid inputs', () => {
      expect(() => downloadBusinessEsgPdf(validInput)).not.toThrow();
    });

    it('handles empty entries array', () => {
      expect(() => downloadBusinessEsgPdf({
        ...validInput,
        entries: [],
      })).not.toThrow();
    });

    it('handles anonymized identities', () => {
      expect(() => downloadBusinessEsgPdf({
        ...validInput,
        hideEmployeeIdentities: true,
        entries: [
          { date: '2026-02-01', category: 'energy', task: 'LED', label: 'Employee 1', co2SavedKg: 5, points: 20 },
        ],
      })).not.toThrow();
    });
  });
});
