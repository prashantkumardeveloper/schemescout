import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authorizeHouseholdAccess, requireAuth } from "@/lib/auth";
import { memberSchema } from "@/lib/validation";
import { triggerHouseholdReevaluation } from "@/lib/eligibility/service";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string; memberId: string }> }
) {
  try {
    const user = await requireAuth();
    const { id, memberId } = await context.params;
    await authorizeHouseholdAccess(id, user);

    const existing = await prisma.householdMember.findFirst({
      where: { id: memberId, householdId: id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 });
    }

    const parsed = memberSchema.partial().parse(await request.json());
    const member = await prisma.householdMember.update({
      where: { id: memberId },
      data: parsed,
    });

    await triggerHouseholdReevaluation(id);

    await recordAuditLog({
      actor: user,
      action: "MEMBER_UPDATED",
      entityType: "HouseholdMember",
      entityId: memberId,
      householdId: id,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ member });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string; memberId: string }> }
) {
  try {
    const user = await requireAuth();
    const { id, memberId } = await context.params;
    await authorizeHouseholdAccess(id, user);

    const existing = await prisma.householdMember.findFirst({
      where: { id: memberId, householdId: id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 });
    }

    await prisma.householdMember.delete({ where: { id: memberId } });
    await triggerHouseholdReevaluation(id);

    await recordAuditLog({
      actor: user,
      action: "MEMBER_DELETED",
      entityType: "HouseholdMember",
      entityId: memberId,
      householdId: id,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
