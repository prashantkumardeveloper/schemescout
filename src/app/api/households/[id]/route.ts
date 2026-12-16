import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authorizeHouseholdAccess, requireAuth } from "@/lib/auth";
import { householdSchema } from "@/lib/validation";
import { triggerHouseholdReevaluation } from "@/lib/eligibility/service";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;
    await authorizeHouseholdAccess(id, user);

    const household = await prisma.household.findUnique({
      where: { id },
      include: {
        members: { orderBy: { createdAt: "asc" } },
        documents: {
          select: {
            id: true,
            category: true,
            title: true,
            status: true,
            fileName: true,
            mimeType: true,
            fileSize: true,
            notes: true,
            memberId: true,
            updatedAt: true,
          },
          orderBy: { updatedAt: "desc" },
        },
        applications: {
          include: { scheme: true },
          orderBy: { lastUpdatedDate: "desc" },
        },
        eligibilityEvaluations: {
          include: { scheme: true },
          orderBy: { status: "asc" },
        },
      },
    });

    return NextResponse.json({ household });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;
    await authorizeHouseholdAccess(id, user);

    const parsed = householdSchema.partial().parse(await request.json());

    const household = await prisma.household.update({
      where: { id },
      data: parsed,
    });

    await triggerHouseholdReevaluation(id);

    await recordAuditLog({
      actor: user,
      action: "HOUSEHOLD_UPDATED",
      entityType: "Household",
      entityId: id,
      householdId: id,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ household });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;
    await authorizeHouseholdAccess(id, user);

    await prisma.household.delete({ where: { id } });

    await recordAuditLog({
      actor: user,
      action: "HOUSEHOLD_DELETED",
      entityType: "Household",
      entityId: id,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
