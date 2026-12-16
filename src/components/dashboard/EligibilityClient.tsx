"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, ClipboardPlus, RefreshCw, ShieldAlert, XCircle } from "lucide-react";
import { useApp } from "@/components/providers/LanguageProvider";
import { DOCUMENT_LABELS } from "@/lib/eligibility/engine";
import { Badge, Button, Card, EmptyState, Select } from "@/components/ui/primitives";
import type { DocumentCategory, EligibilityStatus } from "@prisma/client";
import type { CriterionCheckResult } from "@/lib/eligibility/types";

interface EvaluationItem {
  id: string;
  householdId: string;
  schemeId: string;
  schemeVersion: number;
  status: EligibilityStatus;
  matchedMemberNames: string[];
  missingDocuments: DocumentCategory[];
  explanationEn: string;
  explanationHi: string;
  criteriaBreakdown: CriterionCheckResult[];
  scheme: {
    id: string;
    slug: string;
    name: string;
    nameHi: string;
    department: string;
    level: string;
    verificationStatus: string;
    benefits: string;
    benefitsHi: string;
  };
}

export function EligibilityClient({
  households,
  initialEvaluations,
}: {
  households: Array<{ id: string; householdName: string }>;
  initialEvaluations: EvaluationItem[];
}) {
  const { lang, t, toast } = useApp();
  const [selectedHouseholdId, setSelectedHouseholdId] = useState(households[0]?.id ?? "");
  const [evaluations, setEvaluations] = useState<EvaluationItem[]>(initialEvaluations);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [loading, setLoading] = useState(false);

  async function handleHouseholdChange(hId: string) {
    setSelectedHouseholdId(hId);
    setLoading(true);
    const res = await fetch(`/api/eligibility?householdId=${encodeURIComponent(hId)}`);
    if (res.ok) {
      const data = await res.json();
      setEvaluations(data.evaluations);
    }
    setLoading(false);
  }

  async function handleReevaluate() {
    if (!selectedHouseholdId) return;
    setLoading(true);
    const res = await fetch("/api/eligibility", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ householdId: selectedHouseholdId }),
    });
    if (res.ok) {
      const data = await res.json();
      setEvaluations(data.evaluations);
      toast({
        title: "Eligibility re-evaluated",
        description: "All published rules checked deterministically.",
        variant: "success",
      });
    }
    setLoading(false);
  }

  async function handleAddToApplications(ev: EvaluationItem) {
    const initialStatus =
      ev.status === "ELIGIBLE" ? "READY_TO_APPLY" : "DOCUMENTS_PENDING";
    const res = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        householdId: selectedHouseholdId,
        schemeId: ev.schemeId,
        status: initialStatus,
        nextAction:
          ev.missingDocuments.length > 0
            ? `Obtain: ${ev.missingDocuments.map((d) => DOCUMENT_LABELS[d].en).join(", ")}`
            : "Submit application on official scheme portal",
      }),
    });

    if (res.ok) {
      toast({
        title: "Added to Application Tracker",
        description: ev.scheme.name,
        variant: "success",
      });
    }
  }

  const filtered = evaluations.filter(
    (ev) => statusFilter === "ALL" || ev.status === statusFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2942]">
            Deterministic Scheme Eligibility Results
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Every result is computed by rule criteria with clear explanations—never AI guesswork.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {households.length > 0 && (
            <Select
              className="w-60"
              value={selectedHouseholdId}
              onChange={(e) => handleHouseholdChange(e.target.value)}
            >
              {households.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.householdName}
                </option>
              ))}
            </Select>
          )}
          <Button variant="primary" onClick={handleReevaluate} disabled={loading || !selectedHouseholdId}>
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            {t.eligibility.runCheck}
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["ALL", "All Schemes"],
            ["ELIGIBLE", t.eligibility.eligible],
            ["POTENTIALLY_ELIGIBLE_MISSING_DOCS", t.eligibility.potentiallyEligible],
            ["NOT_ELIGIBLE", t.eligibility.notEligible],
          ] as const
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => setStatusFilter(val)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              statusFilter === val
                ? "bg-[#0F2942] text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {households.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="h-6 w-6" />}
          title="No household selected"
          description="Create a household profile first to run deterministic scheme discovery."
          action={
            <Link href="/dashboard/households">
              <Button variant="secondary">Create Household</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((ev) => (
            <Card key={ev.id} className="p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        ev.status === "ELIGIBLE"
                          ? "success"
                          : ev.status === "POTENTIALLY_ELIGIBLE_MISSING_DOCS"
                          ? "warning"
                          : "danger"
                      }
                    >
                      {ev.status === "ELIGIBLE"
                        ? t.eligibility.eligible
                        : ev.status === "POTENTIALLY_ELIGIBLE_MISSING_DOCS"
                        ? t.eligibility.potentiallyEligible
                        : t.eligibility.notEligible}
                    </Badge>
                    <Badge variant="neutral">Rule v{ev.schemeVersion}</Badge>
                    <Badge variant={ev.scheme.verificationStatus === "VERIFIED" ? "navy" : "warning"}>
                      {ev.scheme.verificationStatus === "VERIFIED" ? "Verified Source" : "Demo Record"}
                    </Badge>
                  </div>
                  <Link
                    href={`/schemes/${ev.scheme.slug}`}
                    className="mt-2 block text-lg font-bold text-[#0F2942] hover:text-[#059669]"
                  >
                    {lang === "hi" ? ev.scheme.nameHi : ev.scheme.name}
                  </Link>
                  <p className="text-xs text-slate-500">{ev.scheme.department}</p>
                </div>

                {ev.status !== "NOT_ELIGIBLE" && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleAddToApplications(ev)}
                  >
                    <ClipboardPlus className="h-4 w-4 text-[#059669]" />
                    Track Application
                  </Button>
                )}
              </div>

              <div className="mt-3 rounded-xl bg-slate-50 p-3.5 text-sm text-slate-800">
                {lang === "hi" ? ev.explanationHi : ev.explanationEn}
              </div>

              {ev.missingDocuments.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-amber-800">Missing Documents:</span>
                  {ev.missingDocuments.map((doc) => (
                    <Badge key={doc} variant="warning">
                      {lang === "hi" ? DOCUMENT_LABELS[doc].hi : DOCUMENT_LABELS[doc].en}
                    </Badge>
                  ))}
                </div>
              )}

              <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {(ev.criteriaBreakdown || []).map((c) => (
                  <div
                    key={c.key}
                    className="flex items-start gap-2 rounded-lg border border-slate-100 bg-white px-3 py-2 text-xs"
                  >
                    {c.passed === true ? (
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    ) : c.passed === null ? (
                      <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                    ) : (
                      <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-500" />
                    )}
                    <div>
                      <p className="font-semibold text-slate-800">
                        {lang === "hi" ? c.labelHi : c.labelEn}
                      </p>
                      <p className="text-slate-600">{lang === "hi" ? c.detailHi : c.detailEn}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
