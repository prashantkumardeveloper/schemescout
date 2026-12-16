import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authorizeHouseholdAccess, requireAuth } from "@/lib/auth";
import { applicationSchema } from "@/lib/validation";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;

    const existing = await prisma.application.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }
    await authorizeHouseholdAccess(existing.householdId, user);

    const parsed = applicationSchema.partial().parse(await request.json());

    const application = await prisma.application.update({
      where: { id },
      data: {
        ...(parsed.status !== undefined ? { status: parsed.status } : {}),
        ...(parsed.referenceNumber !== undefined ? { referenceNumber: parsed.referenceNumber } : {}),
        ...(parsed.appliedDate !== undefined
          ? { appliedDate: parsed.appliedDate ? new Date(parsed.appliedDate) : null }
          : {}),
        ...(parsed.nextAction !== undefined ? { nextAction: parsed.nextAction } : {}),
        ...(parsed.nextActionDate !== undefined
          ? { nextActionDate: parsed.nextActionDate ? new Date(parsed.nextActionDate) : null }
          : {}),
        ...(parsed.notes !== undefined ? { notes: parsed.notes } : {}),
        lastUpdatedDate: new Date(),
      },
      include: { scheme: true, household: { select: { id: true, householdName: true } } },
    });

    await recordAuditLog({
      actor: user,
      action: "APPLICATION_UPDATED",
      entityType: "Application",
      entityId: application.id,
      householdId: existing.householdId,
      metadata: { status: application.status },
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ application });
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

    const existing = await prisma.application.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }
    await authorizeHouseholdAccess(existing.householdId, user);

    await prisma.application.delete({ where: { id } });

    await recordAuditLog({
      actor: user,
      action: "APPLICATION_DELETED",
      entityType: "Application",
      entityId: id,
      householdId: existing.householdId,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
