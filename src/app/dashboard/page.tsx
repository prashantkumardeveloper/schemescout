import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { DashboardOverviewClient } from "@/components/dashboard/DashboardOverviewClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireAuth();

  const householdFilter =
    user.role === "ADMIN"
      ? {}
      : user.role === "OPERATOR"
      ? { OR: [{ assignedOperatorId: user.userId }, { ownerId: user.userId }] }
      : { ownerId: user.userId };

  const households = await prisma.household.findMany({
    where: householdFilter,
    include: {
      members: { select: { id: true } },
      documents: { select: { id: true, status: true } },
      eligibilityEvaluations: { select: { status: true } },
      applications: { select: { status: true } },
    },
  });

  const householdIds = households.map((h) => h.id);

  const [upcomingSchemes, recentLogs] = await Promise.all([
    prisma.scheme.findMany({
      where: {
        publicationStatus: "PUBLISHED",
        applicationDeadline: { gte: new Date() },
      },
      orderBy: { applicationDeadline: "asc" },
      take: 5,
    }),
    prisma.auditLog.findMany({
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
      take: 6,
    }),
  ]);

  let totalMembers = 0;
  let eligibleCount = 0;
  let potentialCount = 0;
  let notEligibleCount = 0;
  let missingDocsCount = 0;
  let appsInProgress = 0;
  let appsApproved = 0;

  const statusBuckets: Record<string, number> = {
    "Not Started": 0,
    "Docs Pending": 0,
    Ready: 0,
    Submitted: 0,
    Review: 0,
    Approved: 0,
  };

  for (const h of households) {
    totalMembers += h.members.length;
    missingDocsCount += h.documents.filter((d) => d.status !== "AVAILABLE").length;
    for (const ev of h.eligibilityEvaluations) {
      if (ev.status === "ELIGIBLE") eligibleCount++;
      else if (ev.status === "POTENTIALLY_ELIGIBLE_MISSING_DOCS") potentialCount++;
      else notEligibleCount++;
    }
    for (const app of h.applications) {
      if (app.status === "APPROVED") {
        appsApproved++;
        statusBuckets["Approved"]++;
      } else {
        if (app.status !== "REJECTED") appsInProgress++;
        if (app.status === "NOT_STARTED") statusBuckets["Not Started"]++;
        if (app.status === "DOCUMENTS_PENDING") statusBuckets["Docs Pending"]++;
        if (app.status === "READY_TO_APPLY") statusBuckets["Ready"]++;
        if (app.status === "SUBMITTED") statusBuckets["Submitted"]++;
        if (app.status === "UNDER_REVIEW") statusBuckets["Review"]++;
      }
    }
  }

  return (
    <DashboardOverviewClient
      stats={{
        householdsCount: households.length,
        totalMembers,
        eligibleCount,
        potentialCount,
        notEligibleCount,
        missingDocsCount,
        appsInProgress,
        appsApproved,
      }}
      applicationBreakdown={Object.entries(statusBuckets).map(([name, count]) => ({ name, count }))}
      upcomingDeadlines={upcomingSchemes.map((s) => ({
        id: s.id,
        slug: s.slug,
        name: s.name,
        nameHi: s.nameHi,
        deadline: s.applicationDeadline!.toISOString(),
      }))}
      recentActivity={recentLogs.map((l) => ({
        id: l.id,
        action: l.action,
        entityType: l.entityType,
        createdAt: l.createdAt.toISOString(),
      }))}
    />
  );
}
