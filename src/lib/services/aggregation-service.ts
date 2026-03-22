import {
  doc,
  collection,
  getDoc,
  getDocs,
  query,
  orderBy,
  limit,
} from "firebase/firestore";
import { db } from "../firebase";
import {
  workplaceOverviewMock,
  scopeEmissionsMock,
  workplaceAlertsMock,
} from "./dashboard-mock-data";
import type { WorkplaceOverviewData, BusinessAlert } from "@/types/types";

export interface EmployeeSummaryEntry {
  label: string; // display name or "Employee NNN"
  co2SavedKg: number;
  habitsCompleted: number;
  date: string;
  category: string;
  task: string;
  points: number;
}

/**
 * Get the workplace overview data for a business.
 * Tries Firestore first (esgMetrics + resourceMetrics + targets + alerts),
 * falls back to mock data if the collections are empty.
 */
export async function getWorkplaceOverview(
  businessId: string,
  period?: string
): Promise<WorkplaceOverviewData> {
  try {
    // If the business has no members/employees yet, return an explicit empty overview.
    // This keeps workplace dashboards visible for business profiles while showing empty data.
    const membersRef = collection(db, "businesses", businessId, "members");
    const membersSnap = await getDocs(membersRef);

    let hasActiveMembers = false;
    if (!membersSnap.empty) {
      hasActiveMembers = membersSnap.docs.some((d) => d.data().status === "active");
    }

    let hasLegacyEmployees = false;
    if (!hasActiveMembers) {
      const legacyEmployeesRef = collection(db, "businesses", businessId, "employees");
      const legacyEmployeesSnap = await getDocs(legacyEmployeesRef);
      hasLegacyEmployees = !legacyEmployeesSnap.empty;
    }

    if (!hasActiveMembers && !hasLegacyEmployees) {
      return buildEmptyOverview();
    }

    // Attempt to read the latest ESG metrics period
    const esgRef = collection(db, "businesses", businessId, "esgMetrics");
    const esgQuery = query(esgRef, orderBy("updatedAt", "desc"), limit(1));
    const esgSnap = await getDocs(esgQuery);

    const resourceRef = collection(db, "businesses", businessId, "resourceMetrics");
    const resourceQuery = query(resourceRef, orderBy("updatedAt", "desc"), limit(1));
    const resourceSnap = await getDocs(resourceQuery);

    const targetsRef = collection(db, "businesses", businessId, "targets");
    const targetsSnap = await getDocs(targetsRef);

    const alertsRef = collection(db, "businesses", businessId, "alerts");
    const alertsQuery = query(alertsRef, orderBy("raisedAt", "desc"), limit(10));
    const alertsSnap = await getDocs(alertsQuery);

    // If no real data — fall back to mock
    if (esgSnap.empty && resourceSnap.empty) {
      return buildMockOverview();
    }

    const esgData = esgSnap.empty ? null : esgSnap.docs[0].data();
    const resourceData = resourceSnap.empty ? null : resourceSnap.docs[0].data();

    // Primary net-zero target
    let netZero = workplaceOverviewMock.netZero;
    if (!targetsSnap.empty) {
      const t = targetsSnap.docs[0].data();
      netZero = {
        currentTons: t.currentTons ?? netZero.currentTons,
        targetTons: t.targetTons ?? netZero.targetTons,
        targetYear: t.targetYear ?? netZero.targetYear,
      };
    }

    const alerts: BusinessAlert[] = alertsSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<BusinessAlert, "id">),
    }));

    const totalScope =
      (esgData?.scope1Tons ?? 0) +
      (esgData?.scope2Tons ?? 0) +
      (esgData?.scope3Tons ?? 0);

    return {
      totalCarbonFootprintTons: totalScope || workplaceOverviewMock.totalCarbonFootprintTons,
      renewableEnergyPercent:
        resourceData?.energy?.renewablePercent ?? workplaceOverviewMock.renewableEnergyPercent,
      overallEsgScore: esgData?.overallEsgScore ?? workplaceOverviewMock.overallEsgScore,
      esgTrendPercent: esgData?.esgTrendPercent ?? workplaceOverviewMock.esgTrendPercent,
      energy: resourceData?.energy ?? workplaceOverviewMock.energy,
      waste: resourceData?.waste ?? workplaceOverviewMock.waste,
      water: resourceData?.water ?? workplaceOverviewMock.water,
      biodiversity: resourceData?.biodiversity ?? workplaceOverviewMock.biodiversity,
      netZero,
      alerts: alerts.length > 0 ? alerts : buildMockAlerts(),
      scopeEmissions: scopeEmissionsMock, // Month-on-month chart always from mock until seeded
      source: "firestore",
    };
  } catch {
    return buildMockOverview();
  }
}

function buildMockAlerts(): BusinessAlert[] {
  return workplaceAlertsMock.map((a) => ({
    id: a.id,
    severity: a.severity,
    type: "operational",
    message: a.message,
    status: "open" as const,
    raisedAt: new Date(),
  }));
}

function buildMockOverview(): WorkplaceOverviewData {
  return {
    ...workplaceOverviewMock,
    alerts: buildMockAlerts(),
    scopeEmissions: scopeEmissionsMock,
    source: "mock",
  };
}

function buildEmptyOverview(): WorkplaceOverviewData {
  return {
    totalCarbonFootprintTons: 0,
    renewableEnergyPercent: 0,
    overallEsgScore: 0,
    esgTrendPercent: 0,
    energy: {
      totalKwh: 0,
      renewablePercent: 0,
      fossilPercent: 0,
      efficiencyInitiatives: 0,
    },
    waste: {
      totalWasteTons: 0,
      recyclingRatePercent: 0,
      hazardousWasteTons: 0,
    },
    water: {
      consumedM3: 0,
      recycledM3: 0,
      stressedAreaImpact: "N/A",
    },
    biodiversity: {
      landUseHectares: 0,
      ecosystemImpact: "N/A",
    },
    netZero: {
      currentTons: 0,
      targetTons: 0,
      targetYear: new Date().getFullYear(),
    },
    alerts: [],
    scopeEmissions: [],
    source: "firestore",
  };
}

/**
 * Get anonymized or named employee task completion summary for a business.
 * Uses the legacy `employees` subcollection for compatibility with existing data.
 */
export async function getEmployeeTaskSummary(
  businessId: string,
  startDate: string,
  endDate: string,
  hideIdentities: boolean
): Promise<EmployeeSummaryEntry[]> {
  // Prefer members subcollection for role-segmented data; fallback to legacy employees
  const membersRef = collection(db, "businesses", businessId, "members");
  const membersSnap = await getDocs(membersRef);

  let employeeUids: Array<{ uid: string; displayName: string }> = [];

  if (!membersSnap.empty) {
    // New path: members subcollection
    await Promise.all(
      membersSnap.docs
        .filter((d) => d.data().status === "active")
        .map(async (memberDoc) => {
          const uid = memberDoc.id;
          const userRef = doc(db, "users", uid);
          const userSnap = await getDoc(userRef);
          const displayName = userSnap.exists()
            ? userSnap.data().displayName || uid
            : uid;
          employeeUids.push({ uid, displayName });
        })
    );
  } else {
    // Legacy path: employees subcollection
    const empRef = collection(db, "businesses", businessId, "employees");
    const empSnap = await getDocs(empRef);
    employeeUids = empSnap.docs.map((d) => ({
      uid: d.data().userId as string,
      displayName: d.data().displayName as string,
    }));
  }

  if (employeeUids.length === 0) return [];

  // Fetch task catalog for CO2 values
  const tasksRef = collection(db, "tasks");
  const tasksSnap = await getDocs(tasksRef);
  const taskCache = new Map<string, { co2: number; points: number; title: string; category: string }>();
  tasksSnap.forEach((d) => {
    taskCache.set(d.id, {
      co2: d.data().co2 || 0,
      points: d.data().points || 0,
      title: d.data().title || "Unknown",
      category: d.data().category || "general",
    });
  });

  const entries: EmployeeSummaryEntry[] = [];

  await Promise.all(
    employeeUids.map(async (emp, idx) => {
      const completionsRef = collection(db, "users", emp.uid, "taskCompletions");
      const q = query(
        completionsRef,
        orderBy("date", "desc")
      );
      const completionsSnap = await getDocs(q);

      const label = hideIdentities
        ? `Employee ${String(idx + 1).padStart(3, "0")}`
        : emp.displayName;

      completionsSnap.docs
        .filter((d) => d.data().date >= startDate && d.data().date <= endDate)
        .forEach((d) => {
          const data = d.data();
          const task = taskCache.get(data.taskId) ?? {
            co2: 0,
            points: 0,
            title: "Unknown",
            category: "general",
          };
          entries.push({
            label,
            co2SavedKg: task.co2,
            habitsCompleted: 1,
            date: data.date,
            category: task.category,
            task: task.title,
            points: task.points,
          });
        });
    })
  );

  // Sort by date desc
  entries.sort((a, b) => b.date.localeCompare(a.date));
  return entries;
}
