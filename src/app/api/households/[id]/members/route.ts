import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authorizeHouseholdAccess, requireAuth } from "@/lib/auth";
import { memberSchema } from "@/lib/validation";
import { triggerHouseholdReevaluation } from "@/lib/eligibility/service";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;
    await authorizeHouseholdAccess(id, user);

    const parsed = memberSchema.parse(await request.json());
    const member = await prisma.householdMember.create({
      data: {
        householdId: id,
        ...parsed,
        annualIncome: parsed.annualIncome ?? null,
        eligibilityNotes: parsed.eligibilityNotes ?? null,
      },
    });

    await triggerHouseholdReevaluation(id);

    await recordAuditLog({
      actor: user,
      action: "MEMBER_ADDED",
      entityType: "HouseholdMember",
      entityId: member.id,
      householdId: id,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ member }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
