import { type NextRequest, NextResponse } from "next/server";
import { verifyFirebaseToken } from "@/lib/utils/verify-token";
import { getAdminDb } from "@/lib/firebase-admin";

export async function GET(req: NextRequest) {
  const uid = await verifyFirebaseToken(req);
  if (!uid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const displayName = searchParams.get("displayName")?.trim();

  if (!displayName) {
    return NextResponse.json(
      { error: "displayName query parameter is required" },
      { status: 400 }
    );
  }

  const snap = await getAdminDb()
    .collection("users")
    .where("displayName", "==", displayName)
    .limit(1)
    .get();

  if (snap.empty) {
    return NextResponse.json({ user: null });
  }

  const data = snap.docs[0].data();

  // Return only uid, displayName, businessId — never email in search results.
  return NextResponse.json({
    user: {
      uid: snap.docs[0].id,
      displayName: data.displayName as string,
      businessId: (data.businessId as string | null) ?? null,
    },
  });
}
