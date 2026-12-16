import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SchemeCatalogClient } from "@/components/schemes/SchemeCatalogClient";
import { Badge } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function SchemesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [{ q }, user, schemes] = await Promise.all([
    searchParams,
    getSessionUser(),
    prisma.scheme.findMany({
      where: { publicationStatus: "PUBLISHED" },
      orderBy: [{ verificationStatus: "asc" }, { name: "asc" }],
    }),
  ]);

  const serialized = schemes.map((s) => ({
    id: s.id,
    slug: s.slug,
    name: s.name,
    nameHi: s.nameHi,
    description: s.description,
    descriptionHi: s.descriptionHi,
    department: s.department,
    departmentHi: s.departmentHi,
    level: s.level,
    applicableState: s.applicableState,
    categoryTag: s.categoryTag,
    benefits: s.benefits,
    benefitsHi: s.benefitsHi,
    verificationStatus: s.verificationStatus,
    lastVerifiedDate: s.lastVerifiedDate?.toISOString() ?? null,
    version: s.version,
    applicationDeadline: s.applicationDeadline?.toISOString() ?? null,
    officialApplicationUrl: s.officialApplicationUrl,
  }));

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader user={user} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Badge variant="navy">Scheme Catalog</Badge>
          <h1 className="mt-2 text-3xl font-bold text-[#0F2942]">
            Government Welfare Schemes Directory
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-600">
            Browse Central and State schemes. Verified records include official portal links and
            verification dates; illustrative records are clearly marked as Demo Records.
          </p>
        </div>

        <SchemeCatalogClient schemes={serialized} initialQuery={q || ""} />
      </main>
      <SiteFooter />
    </div>
  );
}
