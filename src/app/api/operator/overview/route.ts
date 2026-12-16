import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";

export async function GET(request: Request) {
  try {
    const user = await requireAuth(["OPERATOR", "ADMIN"]);
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim();

    const scopeWhere =
      user.role === "ADMIN"
        ? {}
        : { OR: [{ assignedOperatorId: user.userId }, { ownerId: user.userId }] };

    const households = await prisma.household.findMany({
      where: {
        ...scopeWhere,
        ...(q
          ? {
              OR: [
                { householdName: { contains: q, mode: "insensitive" } },
                { district: { contains: q, mode: "insensitive" } },
                { state: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: {
        owner: { select: { id: true, name: true, email: true, phone: true } },
        members: true,
        documents: { select: { id: true, category: true, title: true, status: true } },
        applications: {
          include: { scheme: { select: { id: true, name: true, nameHi: true, slug: true } } },
        },
        eligibilityEvaluations: {
          include: { scheme: { select: { id: true, name: true, nameHi: true } } },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    const householdIds = households.map((h) => h.id);
    const auditLogs = await prisma.auditLog.findMany({
      where:
        user.role === "ADMIN"
          ? {}
          : {
              OR: [
                { actorId: user.userId },
                ...(householdIds.length > 0 ? [{ householdId: { in: householdIds } }] : []),
              ],
            },
      orderBy: { createdAt: "desc" },
      take: 30,
    });

    return NextResponse.json({ households, auditLogs });
  } catch (err) {
    return handleApiError(err);
  }
}
