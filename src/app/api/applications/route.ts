import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authorizeHouseholdAccess, requireAuth } from "@/lib/auth";
import { applicationSchema } from "@/lib/validation";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);
    const householdId = searchParams.get("householdId");

    if (householdId) {
      await authorizeHouseholdAccess(householdId, user);
    }

    const whereClause = householdId
      ? { householdId }
      : user.role === "ADMIN"
      ? {}
      : user.role === "OPERATOR"
      ? { household: { OR: [{ assignedOperatorId: user.userId }, { ownerId: user.userId }] } }
      : { household: { ownerId: user.userId } };

    const applications = await prisma.application.findMany({
      where: whereClause,
      include: {
        scheme: true,
        household: { select: { id: true, householdName: true, state: true, district: true } },
      },
      orderBy: { lastUpdatedDate: "desc" },
    });

    return NextResponse.json({ applications });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const parsed = applicationSchema.parse(await request.json());

    await authorizeHouseholdAccess(parsed.householdId, user);

    const application = await prisma.application.upsert({
      where: {
        householdId_schemeId: {
          householdId: parsed.householdId,
          schemeId: parsed.schemeId,
        },
      },
      update: {
        status: parsed.status,
        referenceNumber: parsed.referenceNumber ?? null,
        appliedDate: parsed.appliedDate ? new Date(parsed.appliedDate) : null,
        nextAction: parsed.nextAction ?? null,
        nextActionDate: parsed.nextActionDate ? new Date(parsed.nextActionDate) : null,
        notes: parsed.notes ?? null,
        lastUpdatedDate: new Date(),
      },
      create: {
        householdId: parsed.householdId,
        schemeId: parsed.schemeId,
        status: parsed.status,
        referenceNumber: parsed.referenceNumber ?? null,
        appliedDate: parsed.appliedDate ? new Date(parsed.appliedDate) : null,
        nextAction: parsed.nextAction ?? null,
        nextActionDate: parsed.nextActionDate ? new Date(parsed.nextActionDate) : null,
        notes: parsed.notes ?? null,
        createdById: user.userId,
      },
      include: { scheme: true, household: { select: { id: true, householdName: true } } },
    });

    await recordAuditLog({
      actor: user,
      action: "APPLICATION_UPSERTED",
      entityType: "Application",
      entityId: application.id,
      householdId: parsed.householdId,
      metadata: { status: application.status, referenceNumber: application.referenceNumber },
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ application }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
