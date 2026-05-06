import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyFirebaseToken } from "@/lib/utils/verify-token";
import { verifyBusinessAdmin } from "@/lib/services/authorization-service";
import { createInvite } from "@/lib/services/invite-service";
import { getAdminAuth } from "@/lib/firebase-admin";

const CreateInviteSchema = z
  .object({
    businessId: z.string().min(1),
    email: z.string().email().optional(),
    targetUid: z.string().min(1).optional(),
    role: z.enum(["employee", "manager"]),
  })
  .refine((data) => data.email || data.targetUid, {
    message: "Either email or targetUid must be provided",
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
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = CreateInviteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { businessId, email: bodyEmail, targetUid, role } = parsed.data;

  // Resolve the invitee's email — either passed directly or looked up by uid via Admin SDK.
  let email: string;
  if (bodyEmail) {
    email = bodyEmail;
  } else {
    const userRecord = await getAdminAuth().getUser(targetUid!);
    if (!userRecord.email) {
      return NextResponse.json(
        { error: "Target user has no email address" },
        { status: 400 }
      );
    }
    email = userRecord.email;
  }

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
