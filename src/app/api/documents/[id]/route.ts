import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authorizeHouseholdAccess, requireAuth } from "@/lib/auth";
import { documentMetaSchema } from "@/lib/validation";
import { triggerHouseholdReevaluation } from "@/lib/eligibility/service";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;

    const existing = await prisma.documentItem.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }
    await authorizeHouseholdAccess(existing.householdId, user);

    const parsed = documentMetaSchema.partial().parse(await request.json());
    const document = await prisma.documentItem.update({
      where: { id },
      data: {
        title: parsed.title,
        status: parsed.status,
        notes: parsed.notes,
        category: parsed.category,
      },
      select: {
        id: true,
        householdId: true,
        category: true,
        title: true,
        status: true,
        fileName: true,
        notes: true,
        updatedAt: true,
      },
    });

    await triggerHouseholdReevaluation(existing.householdId);

    await recordAuditLog({
      actor: user,
      action: "DOCUMENT_UPDATED",
      entityType: "DocumentItem",
      entityId: id,
      householdId: existing.householdId,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ document });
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

    const existing = await prisma.documentItem.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }
    await authorizeHouseholdAccess(existing.householdId, user);

    await prisma.documentItem.delete({ where: { id } });
    await triggerHouseholdReevaluation(existing.householdId);

    await recordAuditLog({
      actor: user,
      action: "DOCUMENT_DELETED",
      entityType: "DocumentItem",
      entityId: id,
      householdId: existing.householdId,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
