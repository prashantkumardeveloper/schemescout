import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { householdSchema } from "@/lib/validation";
import { triggerHouseholdReevaluation } from "@/lib/eligibility/service";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("q")?.trim();

    const whereClause =
      user.role === "ADMIN"
        ? {}
        : user.role === "OPERATOR"
        ? { OR: [{ assignedOperatorId: user.userId }, { ownerId: user.userId }] }
        : { ownerId: user.userId };

    const households = await prisma.household.findMany({
      where: {
        ...whereClause,
        ...(search
          ? {
              OR: [
                { householdName: { contains: search, mode: "insensitive" } },
                { district: { contains: search, mode: "insensitive" } },
                { state: { contains: search, mode: "insensitive" } },
                { pinCode: { contains: search } },
              ],
            }
          : {}),
      },
      include: {
        members: true,
        documents: {
          select: { id: true, category: true, title: true, status: true, fileName: true },
        },
        applications: {
          include: { scheme: { select: { id: true, name: true, nameHi: true, slug: true } } },
        },
        eligibilityEvaluations: {
          select: { status: true },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json({ households });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const parsed = householdSchema.parse(await request.json());

    const household = await prisma.household.create({
      data: {
        householdName: parsed.householdName,
        state: parsed.state,
        district: parsed.district,
        pinCode: parsed.pinCode,
        annualIncomeRange: parsed.annualIncomeRange,
        annualIncomeNumeric: parsed.annualIncomeNumeric ?? null,
        areaType: parsed.areaType,
        socialCategory: parsed.socialCategory,
        isBpl: parsed.isBpl,
        followUpStatus: parsed.followUpStatus ?? null,
        followUpNotes: parsed.followUpNotes ?? null,
        ownerId: user.userId,
        assignedOperatorId: user.role === "OPERATOR" ? user.userId : null,
      },
      include: { members: true, documents: true },
    });

    await triggerHouseholdReevaluation(household.id);

    await recordAuditLog({
      actor: user,
      action: "HOUSEHOLD_CREATED",
      entityType: "Household",
      entityId: household.id,
      householdId: household.id,
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ household }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
