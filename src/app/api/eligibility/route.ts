import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { authorizeHouseholdAccess, requireAuth } from "@/lib/auth";
import { evaluateAndPersistHousehold } from "@/lib/eligibility/service";
import { handleApiError } from "@/lib/api-helpers";

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);
    const householdId = searchParams.get("householdId");

    if (!householdId) {
      return NextResponse.json({ error: "householdId query parameter is required" }, { status: 400 });
    }

    await authorizeHouseholdAccess(householdId, user);

    let evaluations = await prisma.eligibilityEvaluation.findMany({
      where: { householdId },
      include: { scheme: true },
      orderBy: [{ status: "asc" }, { evaluatedAt: "desc" }],
    });

    if (evaluations.length === 0) {
      await evaluateAndPersistHousehold(householdId);
      evaluations = await prisma.eligibilityEvaluation.findMany({
        where: { householdId },
        include: { scheme: true },
        orderBy: [{ status: "asc" }, { evaluatedAt: "desc" }],
      });
    }

    return NextResponse.json({ evaluations });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const body = z.object({ householdId: z.string().min(1) }).parse(await request.json());

    await authorizeHouseholdAccess(body.householdId, user);
    await evaluateAndPersistHousehold(body.householdId);

    const evaluations = await prisma.eligibilityEvaluation.findMany({
      where: { householdId: body.householdId },
      include: { scheme: true },
      orderBy: [{ status: "asc" }, { evaluatedAt: "desc" }],
    });

    return NextResponse.json({ evaluations });
  } catch (err) {
    return handleApiError(err);
  }
}
