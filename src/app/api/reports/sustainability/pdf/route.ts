import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyFirebaseToken } from "@/lib/utils/verify-token";
import { userService } from "@/lib/services/user-service";

const SustainabilityPdfSchema = z.object({
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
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

  const parsed = SustainabilityPdfSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { startDate, endDate } = parsed.data;

  try {
    const stats = await userService.getUserDashboardStats(uid, startDate, endDate);
    // Return the data for client-side PDF generation
    return NextResponse.json({
      uid,
      startDate,
      endDate,
      completions: stats.completions,
      totalCO2: stats.totalCO2,
      totalPoints: stats.totalPoints,
    });
  } catch (error) {
    console.error("User PDF data error:", error);
    return NextResponse.json({ error: "Failed to fetch report data" }, { status: 500 });
  }
}
