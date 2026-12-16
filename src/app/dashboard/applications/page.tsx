import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { ApplicationsClient } from "@/components/dashboard/ApplicationsClient";

export const dynamic = "force-dynamic";

export default async function ApplicationsPage() {
  const user = await requireAuth();

  const householdWhere =
    user.role === "ADMIN"
      ? {}
      : user.role === "OPERATOR"
      ? { OR: [{ assignedOperatorId: user.userId }, { ownerId: user.userId }] }
      : { ownerId: user.userId };

  const [applications, households, schemes] = await Promise.all([
    prisma.application.findMany({
      where: { household: householdWhere },
      include: {
        scheme: { select: { id: true, name: true, nameHi: true, slug: true } },
        household: { select: { id: true, householdName: true } },
      },
      orderBy: { lastUpdatedDate: "desc" },
    }),
    prisma.household.findMany({
      where: householdWhere,
      select: { id: true, householdName: true },
    }),
    prisma.scheme.findMany({
      where: { publicationStatus: "PUBLISHED" },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <ApplicationsClient
      initialApplications={applications.map((a) => ({
        ...a,
        appliedDate: a.appliedDate?.toISOString() ?? null,
        nextActionDate: a.nextActionDate?.toISOString() ?? null,
        lastUpdatedDate: a.lastUpdatedDate.toISOString(),
      }))}
      households={households}
      schemes={schemes}
    />
  );
}
