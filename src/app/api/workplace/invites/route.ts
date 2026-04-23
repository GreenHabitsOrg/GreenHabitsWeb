import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyFirebaseToken } from "@/lib/utils/verify-token";
import { verifyBusinessAdmin } from "@/lib/services/authorization-service";
import { createInvite } from "@/lib/services/invite-service";

const CreateInviteSchema = z.object({
  businessId: z.string().min(1),
  email: z.string().email(),
  role: z.enum(["employee", "manager"]),
});

export async function POST(req: NextRequest) {
  // Verify auth
  const uid = await verifyFirebaseToken(req);
  if (!uid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Parse + validate body
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = CreateInviteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { businessId, email, role } = parsed.data;

  // Authorization: must be owner/admin
  const isAdmin = await verifyBusinessAdmin(uid, businessId);
  if (!isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const result = await createInvite(businessId, email, role, uid);
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error("Create invite error:", error);
    return NextResponse.json({ error: "Failed to create invite" }, { status: 500 });
  }
}
