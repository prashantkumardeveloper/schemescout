import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { LandingContent } from "@/components/landing/LandingContent";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [user, publishedSchemeCount, verifiedCount] = await Promise.all([
    getSessionUser(),
    prisma.scheme.count({ where: { publicationStatus: "PUBLISHED" } }),
    prisma.scheme.count({
      where: { publicationStatus: "PUBLISHED", verificationStatus: "VERIFIED" },
    }),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader user={user} />
      <main className="flex-1">
        <LandingContent
          publishedSchemeCount={publishedSchemeCount}
          verifiedCount={verifiedCount}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
