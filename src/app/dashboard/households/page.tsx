import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { HouseholdsClient } from "@/components/dashboard/HouseholdsClient";

export const dynamic = "force-dynamic";

export default async function HouseholdsPage() {
  const user = await requireAuth();

  const whereClause =
    user.role === "ADMIN"
      ? {}
      : user.role === "OPERATOR"
      ? { OR: [{ assignedOperatorId: user.userId }, { ownerId: user.userId }] }
      : { ownerId: user.userId };

  const households = await prisma.household.findMany({
    where: whereClause,
    include: { members: { orderBy: { createdAt: "asc" } } },
    orderBy: { updatedAt: "desc" },
  });

  return <HouseholdsClient initialHouseholds={households} />;
}
