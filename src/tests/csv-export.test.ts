import { generateCSRReport, downloadCSV } from '@/lib/services/csv-export';
import type { CSRReportEntry } from '@/types/types';

const mockEntries: CSRReportEntry[] = [
  {
    date: '2026-03-01',
    category: 'energy',
    taskTitle: 'LED retrofit',
    employeeName: 'Alice',
    co2SavedKg: 10.5,
    pointsEarned: 15,
    waterSavedLiters: 0,
    plasticAvoidedKg: 0,
  },
  {
    date: '2026-03-02',
    category: 'waste',
    taskTitle: 'Recycling audit',
    employeeName: 'Bob',
    co2SavedKg: 5.2,
    pointsEarned: 10,
    waterSavedLiters: 20,
    plasticAvoidedKg: 1.5,
  },
];

describe('csv-export', () => {
  describe('generateCSRReport', () => {
    it('generates valid CSV with headers', () => {
      const csv = generateCSRReport(mockEntries, '2026-03-01', '2026-03-31');
      const lines = csv.split('\n');

      expect(lines[0]).toBe('Date,Category,Task,Employee,CO2 Saved (kg),Points Earned,Water Saved (L),Plastic Avoided (kg)');
    });

    it('includes all data rows', () => {
      const csv = generateCSRReport(mockEntries, '2026-03-01', '2026-03-31');
      const lines = csv.split('\n');

      // Header + 2 data rows + empty row + totals + empty + period + generated + branding = 9
      expect(lines.length).toBeGreaterThanOrEqual(8);
    });

    it('calculates correct totals', () => {
      const csv = generateCSRReport(mockEntries, '2026-03-01', '2026-03-31');

      expect(csv).toContain('TOTALS');
      expect(csv).toContain('15.70'); // 10.5 + 5.2
      expect(csv).toContain('25');    // 15 + 10
    });

    it('includes report period', () => {
      const csv = generateCSRReport(mockEntries, '2026-03-01', '2026-03-31');
      expect(csv).toContain('Report Period: 2026-03-01 to 2026-03-31');
    });

    it('handles empty entries array', () => {
      const csv = generateCSRReport([], '2026-03-01', '2026-03-31');
      expect(csv).toContain('TOTALS');
      expect(csv).toContain('0.00'); // zero CO2
    });

    it('escapes double quotes in task titles', () => {
      const entriesWithQuotes: CSRReportEntry[] = [{
        ...mockEntries[0],
        taskTitle: 'Task with "quotes" inside',
      }];
      const csv = generateCSRReport(entriesWithQuotes, '2026-03-01', '2026-03-31');
      expect(csv).toContain('""quotes""');
    });
  });

  describe('downloadCSV', () => {
    it('creates a blob and triggers download', () => {
      // Mock DOM APIs
      const mockLink = {
        href: '',
        setAttribute: jest.fn(),
        style: { display: '' },
        click: jest.fn(),
      };
      const createElementSpy = jest.spyOn(document, 'createElement').mockReturnValue(mockLink as unknown as HTMLElement);
      const appendChildSpy = jest.spyOn(document.body, 'appendChild').mockImplementation(() => null as unknown as HTMLElement);
      const removeChildSpy = jest.spyOn(document.body, 'removeChild').mockImplementation(() => null as unknown as HTMLElement);

      // jsdom doesn't have URL.createObjectURL, define it
      const origCreateObjectURL = URL.createObjectURL;
      const origRevokeObjectURL = URL.revokeObjectURL;
      URL.createObjectURL = jest.fn(() => 'blob:test');
      URL.revokeObjectURL = jest.fn();

      downloadCSV('test,csv,content', 'report.csv');

      expect(createElementSpy).toHaveBeenCalledWith('a');
      expect(mockLink.setAttribute).toHaveBeenCalledWith('download', 'report.csv');
      expect(mockLink.click).toHaveBeenCalled();
      expect(URL.revokeObjectURL).toHaveBeenCalled();

      createElementSpy.mockRestore();
      appendChildSpy.mockRestore();
      removeChildSpy.mockRestore();
      URL.createObjectURL = origCreateObjectURL;
      URL.revokeObjectURL = origRevokeObjectURL;
    });
  });
});
