import { NextRequest, NextResponse } from "next/server";
import { verifyFirebaseToken } from "@/lib/utils/verify-token";
import { verifyBusinessAccess } from "@/lib/services/authorization-service";
import { getWorkplaceOverview } from "@/lib/services/aggregation-service";

export async function GET(req: NextRequest) {
  const uid = await verifyFirebaseToken(req);
  if (!uid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const businessId = searchParams.get("businessId");
  const period = searchParams.get("period") ?? undefined;

  if (!businessId) {
    return NextResponse.json({ error: "businessId is required" }, { status: 400 });
  }

  const hasAccess = await verifyBusinessAccess(uid, businessId);
  if (!hasAccess) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const overview = await getWorkplaceOverview(businessId, period);
    return NextResponse.json(overview);
  } catch (error) {
    console.error("Workplace overview error:", error);
    return NextResponse.json({ error: "Failed to fetch overview" }, { status: 500 });
  }
}
