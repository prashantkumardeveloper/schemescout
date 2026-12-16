import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { DocumentsClient } from "@/components/dashboard/DocumentsClient";

export const dynamic = "force-dynamic";

export default async function DocumentsPage() {
  const user = await requireAuth();

  const householdWhere =
    user.role === "ADMIN"
      ? {}
      : user.role === "OPERATOR"
      ? { OR: [{ assignedOperatorId: user.userId }, { ownerId: user.userId }] }
      : { ownerId: user.userId };

  const [households, documents] = await Promise.all([
    prisma.household.findMany({
      where: householdWhere,
      select: { id: true, householdName: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.documentItem.findMany({
      where: { household: householdWhere },
      select: {
        id: true,
        householdId: true,
        category: true,
        title: true,
        status: true,
        fileName: true,
        notes: true,
        household: { select: { id: true, householdName: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  return <DocumentsClient initialDocuments={documents} households={households} />;
}
