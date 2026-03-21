import jsPDF from "jspdf";
import type { WorkplaceReportEntry } from "./dashboard-mock-data";

interface UserSustainabilityPdfInput {
  displayName: string;
  periodLabel: string;
  entries: WorkplaceReportEntry[];
}

interface BusinessEsgPdfInput {
  periodLabel: string;
  hideEmployeeIdentities: boolean;
  overview: {
    totalCarbonFootprintTons: number;
    renewableEnergyPercent: number;
    overallEsgScore: number;
    esgTrendPercent: number;
    netZero: {
      currentTons: number;
      targetTons: number;
      targetYear: number;
    };
  };
  entries: WorkplaceReportEntry[];
}

function line(document: jsPDF, text: string, y: number, bold = false) {
  document.setFont("helvetica", bold ? "bold" : "normal");
  document.text(text, 14, y);
}

export function downloadUserSustainabilityPdf(input: UserSustainabilityPdfInput) {
  const document = new jsPDF();
  let currentY = 16;

  line(document, "GreenHabits Sustainability Report", currentY, true);
  currentY += 8;
  line(document, `Profile: ${input.displayName}`, currentY);
  currentY += 6;
  line(document, `Period: ${input.periodLabel}`, currentY);
  currentY += 10;

  const totalCo2 = input.entries.reduce((sum, item) => sum + item.co2SavedKg, 0);
  const totalPoints = input.entries.reduce((sum, item) => sum + item.points, 0);

  line(document, `Entries: ${input.entries.length}`, currentY);
  currentY += 6;
  line(document, `CO2 Saved: ${totalCo2.toFixed(2)} kg`, currentY);
  currentY += 6;
  line(document, `Points Earned: ${totalPoints}`, currentY);
  currentY += 10;

  line(document, "Task Breakdown", currentY, true);
  currentY += 8;

  input.entries.slice(0, 18).forEach((entry, index) => {
    if (currentY > 280) {
      document.addPage();
      currentY = 16;
    }

    line(
      document,
      `${index + 1}. ${entry.date} | ${entry.category} | ${entry.task} | ${entry.co2SavedKg.toFixed(1)}kg`,
      currentY
    );
    currentY += 6;
  });

  const filename = `GreenHabits_Sustainability_${input.periodLabel}.pdf`;
  document.save(filename);
}

export function downloadBusinessEsgPdf(input: BusinessEsgPdfInput) {
  const document = new jsPDF();
  let currentY = 16;

  line(document, "GreenHabits ESG Report", currentY, true);
  currentY += 8;
  line(document, `Period: ${input.periodLabel}`, currentY);
  currentY += 6;
  line(document, `Employee identities hidden: ${input.hideEmployeeIdentities ? "Yes" : "No"}`, currentY);
  currentY += 10;

  line(document, "ESG Summary", currentY, true);
  currentY += 8;
  line(document, `Total Carbon Footprint: ${input.overview.totalCarbonFootprintTons.toFixed(1)} tCO2e`, currentY);
  currentY += 6;
  line(document, `Renewable Energy: ${input.overview.renewableEnergyPercent}%`, currentY);
  currentY += 6;
  line(document, `Overall ESG Score: ${input.overview.overallEsgScore}/100`, currentY);
  currentY += 6;
  line(document, `ESG Trend: +${input.overview.esgTrendPercent}%`, currentY);
  currentY += 6;
  line(
    document,
    `Net-Zero: ${input.overview.netZero.currentTons.toFixed(1)} -> ${input.overview.netZero.targetTons.toFixed(1)} tCO2e by ${input.overview.netZero.targetYear}`,
    currentY
  );
  currentY += 10;

  line(document, "Employee Task Completion Summary", currentY, true);
  currentY += 8;

  input.entries.slice(0, 22).forEach((entry, index) => {
    if (currentY > 280) {
      document.addPage();
      currentY = 16;
    }

    const employeeLabel = input.hideEmployeeIdentities
      ? `Employee ${String(index + 1).padStart(3, "0")}`
      : entry.employeeName;

    line(
      document,
      `${index + 1}. ${entry.date} | ${entry.category} | ${employeeLabel} | ${entry.co2SavedKg.toFixed(1)}kg | ${entry.points}pts`,
      currentY
    );
    currentY += 6;
  });

  const filename = `GreenHabits_ESG_${input.periodLabel}.pdf`;
  document.save(filename);
}
