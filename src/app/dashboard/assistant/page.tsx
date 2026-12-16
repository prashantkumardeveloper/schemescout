import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { AssistantWorkspaceClient } from "@/components/dashboard/AssistantWorkspaceClient";

export const dynamic = "force-dynamic";

export default async function AssistantPage() {
  const user = await requireAuth();

  const householdWhere =
    user.role === "ADMIN"
      ? {}
      : user.role === "OPERATOR"
      ? { OR: [{ assignedOperatorId: user.userId }, { ownerId: user.userId }] }
      : { ownerId: user.userId };

  const [schemes, households] = await Promise.all([
    prisma.scheme.findMany({
      where: { publicationStatus: "PUBLISHED" },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.household.findMany({
      where: householdWhere,
      select: { id: true, householdName: true },
    }),
  ]);

  return <AssistantWorkspaceClient schemes={schemes} households={households} />;
}
