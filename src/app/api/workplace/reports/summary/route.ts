import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyFirebaseToken } from "@/lib/utils/verify-token";
import { verifyBusinessAccess } from "@/lib/services/authorization-service";
import { getEmployeeTaskSummary } from "@/lib/services/aggregation-service";

const PeriodSchema = z.object({
  businessId: z.string().min(1),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  hideIdentities: z
    .string()
    .optional()
    .transform((v) => v !== "false"),
});

export async function GET(req: NextRequest) {
  const uid = await verifyFirebaseToken(req);
  if (!uid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const parsed = PeriodSchema.safeParse(Object.fromEntries(searchParams));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { businessId, startDate, endDate, hideIdentities } = parsed.data;

  const hasAccess = await verifyBusinessAccess(uid, businessId);
  if (!hasAccess) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const entries = await getEmployeeTaskSummary(businessId, startDate, endDate, hideIdentities);
    return NextResponse.json({ entries, total: entries.length });
  } catch (error) {
    console.error("Reports summary error:", error);
    return NextResponse.json({ error: "Failed to fetch report data" }, { status: 500 });
  }
}
