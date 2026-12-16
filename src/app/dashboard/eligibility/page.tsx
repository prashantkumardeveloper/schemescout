import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { EligibilityClient } from "@/components/dashboard/EligibilityClient";
import type { CriterionCheckResult } from "@/lib/eligibility/types";

export const dynamic = "force-dynamic";

export default async function EligibilityPage() {
  const user = await requireAuth();

  const householdWhere =
    user.role === "ADMIN"
      ? {}
      : user.role === "OPERATOR"
      ? { OR: [{ assignedOperatorId: user.userId }, { ownerId: user.userId }] }
      : { ownerId: user.userId };

  const households = await prisma.household.findMany({
    where: householdWhere,
    select: { id: true, householdName: true },
    orderBy: { updatedAt: "desc" },
  });

  const firstId = households[0]?.id;
  const evaluations = firstId
    ? await prisma.eligibilityEvaluation.findMany({
        where: { householdId: firstId },
        include: { scheme: true },
        orderBy: [{ status: "asc" }, { evaluatedAt: "desc" }],
      })
    : [];

  return (
    <EligibilityClient
      households={households}
      initialEvaluations={evaluations.map((e) => ({
        id: e.id,
        householdId: e.householdId,
        schemeId: e.schemeId,
        schemeVersion: e.schemeVersion,
        status: e.status,
        matchedMemberNames: e.matchedMemberNames,
        missingDocuments: e.missingDocuments,
        explanationEn: e.explanationEn,
        explanationHi: e.explanationHi,
        criteriaBreakdown: (e.criteriaBreakdown ?? []) as unknown as CriterionCheckResult[],
        scheme: {
          id: e.scheme.id,
          slug: e.scheme.slug,
          name: e.scheme.name,
          nameHi: e.scheme.nameHi,
          department: e.scheme.department,
          level: e.scheme.level,
          verificationStatus: e.scheme.verificationStatus,
          benefits: e.scheme.benefits,
          benefitsHi: e.scheme.benefitsHi,
        },
      }))}
    />
  );
}
