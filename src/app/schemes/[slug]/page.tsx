import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, CheckCircle2, ExternalLink, FileText, ShieldAlert } from "lucide-react";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { DOCUMENT_LABELS } from "@/lib/eligibility/engine";
import type { SchemeEligibilityRules } from "@/lib/eligibility/types";
import { AssistantPanel } from "@/components/assistant/AssistantPanel";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function SchemeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [user, scheme] = await Promise.all([
    getSessionUser(),
    prisma.scheme.findUnique({
      where: { slug },
      include: { ruleVersions: { orderBy: { version: "desc" }, take: 5 } },
    }),
  ]);

  if (!scheme || (scheme.publicationStatus !== "PUBLISHED" && user?.role !== "ADMIN")) {
    notFound();
  }

  let primaryHouseholdId: string | undefined;
  let evaluation: {
    status: string;
    explanationEn: string;
    explanationHi: string;
    missingDocuments: string[];
  } | null = null;

  if (user) {
    const h = await prisma.household.findFirst({
      where:
        user.role === "ADMIN"
          ? {}
          : user.role === "OPERATOR"
          ? { OR: [{ assignedOperatorId: user.userId }, { ownerId: user.userId }] }
          : { ownerId: user.userId },
      select: { id: true },
    });
    if (h) {
      primaryHouseholdId = h.id;
      evaluation = await prisma.eligibilityEvaluation.findUnique({
        where: { householdId_schemeId: { householdId: h.id, schemeId: scheme.id } },
      });
    }
  }

  const rules = (scheme.eligibilityRules ?? {}) as SchemeEligibilityRules;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader user={user} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/schemes"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0F2942]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Scheme Directory
        </Link>

        <div className="mt-5 grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <Card className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={scheme.level === "CENTRAL" ? "navy" : "info"}>
                  {scheme.level === "CENTRAL"
                    ? "Central Government Scheme"
                    : `State Scheme (${scheme.applicableState})`}
                </Badge>
                {scheme.verificationStatus === "VERIFIED" ? (
                  <Badge variant="success">
                    <CheckCircle2 className="h-3 w-3" />
                    Verified Official Source
                  </Badge>
                ) : (
                  <Badge variant="warning">
                    <ShieldAlert className="h-3 w-3" />
                    Demo Scheme Record
                  </Badge>
                )}
                <Badge variant="neutral">Rule Version v{scheme.version}</Badge>
              </div>

              <h1 className="mt-4 text-2xl font-bold text-[#0F2942] sm:text-3xl">
                {scheme.name}
              </h1>
              <p className="mt-1 text-base font-medium text-emerald-800">{scheme.nameHi}</p>
              <p className="mt-1 text-xs text-slate-500">
                {scheme.department} • {scheme.departmentHi}
              </p>

              <div className="mt-5 space-y-3 text-sm leading-relaxed text-slate-700">
                <p>{scheme.description}</p>
                <p className="text-slate-600">{scheme.descriptionHi}</p>
              </div>

              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                  Benefits / मुख्य लाभ
                </h2>
                <p className="mt-1 text-sm font-medium text-emerald-950">{scheme.benefits}</p>
                <p className="mt-1 text-xs text-emerald-900">{scheme.benefitsHi}</p>
              </div>

              {evaluation && (
                <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0F2942]">
                      Your Household Deterministic Result
                    </span>
                    <Badge
                      variant={
                        evaluation.status === "ELIGIBLE"
                          ? "success"
                          : evaluation.status === "POTENTIALLY_ELIGIBLE_MISSING_DOCS"
                          ? "warning"
                          : "danger"
                      }
                    >
                      {evaluation.status.replaceAll("_", " ")}
                    </Badge>
                  </div>
                  <p className="mt-2 text-sm text-slate-800">{evaluation.explanationEn}</p>
                  <p className="mt-1 text-xs text-slate-600">{evaluation.explanationHi}</p>
                </div>
              )}

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={scheme.officialApplicationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="secondary">
                    Visit Official Application Portal
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </a>
                <a href={scheme.sourceUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline">
                    Verify Official Source
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </a>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-lg font-bold text-[#0F2942]">
                Deterministic Eligibility Rules &amp; Required Documents
              </h2>
              <p className="mt-1 text-sm text-slate-600">{scheme.eligibilitySummary}</p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 text-xs">
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="font-semibold text-slate-700">Max Annual Income:</span>{" "}
                  {rules.maxAnnualIncome
                    ? `₹${rules.maxAnnualIncome.toLocaleString("en-IN")}`
                    : "No fixed income cap"}
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="font-semibold text-slate-700">Applicable Area:</span>{" "}
                  {rules.areaTypes?.join(", ") || "Rural & Urban"}
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="font-semibold text-slate-700">Last Verified:</span>{" "}
                  {formatDate(scheme.lastVerifiedDate)}
                </div>
                <div className="rounded-xl bg-slate-50 p-3 flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-slate-500" />
                  <span className="font-semibold text-slate-700">Deadline:</span>{" "}
                  {scheme.applicationDeadline ? formatDate(scheme.applicationDeadline) : "Open"}
                </div>
              </div>

              <h3 className="mt-5 text-sm font-semibold text-slate-800">
                Required Documents Checklist
              </h3>
              <ul className="mt-2.5 space-y-2">
                {scheme.requiredDocuments.map((doc) => (
                  <li
                    key={doc}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3 text-xs"
                  >
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                    <div>
                      <p className="font-semibold text-slate-900">
                        {DOCUMENT_LABELS[doc].en} ({DOCUMENT_LABELS[doc].hi})
                      </p>
                      <p className="mt-0.5 text-slate-600">
                        Where to obtain: {DOCUMENT_LABELS[doc].whereToObtainEn}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <div className="lg:col-span-5">
            <AssistantPanel
              schemeId={scheme.id}
              schemeName={scheme.name}
              householdId={primaryHouseholdId}
              isAuthenticated={Boolean(user)}
            />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
