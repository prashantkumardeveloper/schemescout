import { NextResponse } from "next/server";
import { clearSessionCookie, getSessionUser } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/api-helpers";

export async function POST(request: Request) {
  const user = await getSessionUser();
  await clearSessionCookie();

  if (user) {
    await recordAuditLog({
      actor: user,
      action: "USER_LOGOUT",
      entityType: "User",
      entityId: user.userId,
      ipAddress: getClientIp(request),
    });
  }

  return NextResponse.json({ success: true });
}
