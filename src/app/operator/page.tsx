import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { OperatorDashboardClient } from "@/components/operator/OperatorDashboardClient";

export const dynamic = "force-dynamic";

export default async function OperatorPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "OPERATOR" && user.role !== "ADMIN") redirect("/dashboard");

  const scopeWhere =
    user.role === "ADMIN"
      ? {}
      : { OR: [{ assignedOperatorId: user.userId }, { ownerId: user.userId }] };

  const households = await prisma.household.findMany({
    where: scopeWhere,
    include: {
      owner: { select: { name: true, email: true, phone: true } },
      members: { select: { id: true, name: true } },
      documents: { select: { id: true, category: true, title: true, status: true } },
      applications: {
        include: { scheme: { select: { name: true } } },
      },
      eligibilityEvaluations: {
        include: { scheme: { select: { name: true } } },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  const householdIds = households.map((h) => h.id);
  const auditLogs = await prisma.auditLog.findMany({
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
    take: 25,
  });

  return (
    <DashboardShell user={user}>
      <OperatorDashboardClient
        households={households.map((h) => ({
          ...h,
          nextFollowUpDate: h.nextFollowUpDate?.toISOString() ?? null,
        }))}
        auditLogs={auditLogs.map((l) => ({
          ...l,
          createdAt: l.createdAt.toISOString(),
        }))}
      />
    </DashboardShell>
  );
}
