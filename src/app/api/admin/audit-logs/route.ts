import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
    await requireAuth(["ADMIN"]);
    const [auditLogs, emailOutbox] = await Promise.all([
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 60,
      }),
      prisma.emailOutbox.findMany({
        orderBy: { createdAt: "desc" },
        take: 25,
      }),
    ]);

    return NextResponse.json({ auditLogs, emailOutbox });
  } catch (err) {
    return handleApiError(err);
  }
}
