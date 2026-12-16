import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/dashboard");

  const [schemes, logs] = await Promise.all([
    prisma.scheme.findMany({
      orderBy: [{ publicationStatus: "asc" }, { updatedAt: "desc" }],
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 40,
    }),
  ]);

  return (
    <DashboardShell user={user}>
      <AdminDashboardClient
        initialSchemes={schemes.map((s) => ({
          id: s.id,
          slug: s.slug,
          name: s.name,
          nameHi: s.nameHi,
          department: s.department,
          level: s.level,
          applicableState: s.applicableState,
          categoryTag: s.categoryTag,
          version: s.version,
          publicationStatus: s.publicationStatus,
          verificationStatus: s.verificationStatus,
          aiGeneratedDraft: s.aiGeneratedDraft,
          lastVerifiedDate: s.lastVerifiedDate?.toISOString() ?? null,
          sourceUrl: s.sourceUrl,
          reviewNotes: s.reviewNotes,
          eligibilityRules: (s.eligibilityRules ?? {}) as Record<string, unknown>,
        }))}
        initialLogs={logs.map((l) => ({
          ...l,
          createdAt: l.createdAt.toISOString(),
        }))}
      />
    </DashboardShell>
  );
}
