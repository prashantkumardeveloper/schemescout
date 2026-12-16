import Link from "next/link";
import { CheckCircle2, Mail, Phone, ShieldAlert, ShieldCheck, UserCheck } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { siteConfig } from "@/config/site";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const user = await getSessionUser();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader user={user} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <Badge variant="navy">About {siteConfig.name}</Badge>
        <h1 className="mt-3 text-3xl font-bold text-[#0F2942] sm:text-4xl">
          Simplifying Welfare Discovery with Deterministic Transparency
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          {siteConfig.description} Families across India often miss vital welfare benefits due to
          fragmented portals, complex eligibility rules, and missing certificates. SchemeScout brings
          household profiling, document readiness, deterministic eligibility matching, and application
          tracking together in one clean bilingual workspace.
        </p>

        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold">Independent Informational Platform</p>
              <p className="mt-1">{siteConfig.disclaimer}</p>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <Card className="p-6">
            <ShieldCheck className="h-6 w-6 text-[#059669]" />
            <h2 className="mt-3 text-base font-bold text-[#0F2942]">Deterministic Engine</h2>
            <p className="mt-2 text-sm text-slate-600">
              All eligibility evaluations run through versioned, auditable rules—never AI guesswork.
            </p>
          </Card>
          <Card className="p-6">
            <UserCheck className="h-6 w-6 text-[#059669]" />
            <h2 className="mt-3 text-base font-bold text-[#0F2942]">Human-in-the-Loop AI</h2>
            <p className="mt-2 text-sm text-slate-600">
              AI assists citizens in English and Hindi and helps admins draft rules that require human approval.
            </p>
          </Card>
          <Card className="p-6">
            <CheckCircle2 className="h-6 w-6 text-[#059669]" />
            <h2 className="mt-3 text-base font-bold text-[#0F2942]">CSC &amp; NGO Ready</h2>
            <p className="mt-2 text-sm text-slate-600">
              Dedicated role-based operator workflows allow community centers to support multiple assigned families.
            </p>
          </Card>
        </div>

        {/* Developer Information Section */}
        <Card className="mt-12 border-slate-200 p-8">
          <Badge variant="success">Developer Information</Badge>
          <h2 className="mt-3 text-2xl font-bold text-[#0F2942]">
            {siteConfig.developer.attribution}
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Designed and engineered from the ground up by <strong>{siteConfig.developer.name}</strong>{" "}
            ({siteConfig.developer.role}) using Next.js App Router, TypeScript, PostgreSQL, Prisma ORM,
            Tailwind CSS, and Recharts.
          </p>
          <div className="mt-5 flex flex-wrap gap-4">
            <a
              href={siteConfig.developer.emailHref}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
            >
              <Mail className="h-4 w-4 text-[#059669]" />
              {siteConfig.developer.email}
            </a>
            <a
              href={siteConfig.developer.mobileHref}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
            >
              <Phone className="h-4 w-4 text-[#059669]" />
              {siteConfig.developer.mobile}
            </a>
            <Link href="/contact">
              <Button variant="primary">Contact &amp; Support Page</Button>
            </Link>
          </div>
        </Card>
      </main>
      <SiteFooter />
    </div>
  );
}
