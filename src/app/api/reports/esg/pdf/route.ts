import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyFirebaseToken } from "@/lib/utils/verify-token";
import { verifyBusinessAdmin } from "@/lib/services/authorization-service";
import { getWorkplaceOverview, getEmployeeTaskSummary } from "@/lib/services/aggregation-service";

const EsgPdfSchema = z.object({
  businessId: z.string().min(1),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  hideEmployeeIdentities: z.boolean().optional().default(true),
});

export async function POST(req: NextRequest) {
  const uid = await verifyFirebaseToken(req);
  if (!uid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = EsgPdfSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { businessId, startDate, endDate, hideEmployeeIdentities } = parsed.data;

  // Only owner/admin can generate ESG report
  const isAdmin = await verifyBusinessAdmin(uid, businessId);
  if (!isAdmin) {
    return NextResponse.json({ error: "Forbidden — business admin only" }, { status: 403 });
  }

  try {
    const [overview, entries] = await Promise.all([
      getWorkplaceOverview(businessId),
      getEmployeeTaskSummary(businessId, startDate, endDate, hideEmployeeIdentities),
    ]);

    return NextResponse.json({
      businessId,
      startDate,
      endDate,
      hideEmployeeIdentities,
      overview,
      entries,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("ESG PDF data error:", error);
    return NextResponse.json({ error: "Failed to generate ESG data" }, { status: 500 });
  }
}
