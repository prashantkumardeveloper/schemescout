"use client";

import { useState } from "react";
import { CheckCircle2, FilePlus2, History, Shield, Sparkles, XCircle } from "lucide-react";
import { useApp } from "@/components/providers/LanguageProvider";
import { Badge, Button, Card, Input, Select, Textarea } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

interface AdminSchemeItem {
  id: string;
  slug: string;
  name: string;
  nameHi: string;
  department: string;
  level: "CENTRAL" | "STATE";
  applicableState: string | null;
  categoryTag: string;
  version: number;
  publicationStatus: "DRAFT" | "PENDING_REVIEW" | "PUBLISHED" | "ARCHIVED";
  verificationStatus: "VERIFIED" | "DEMO_RECORD";
  aiGeneratedDraft: boolean;
  lastVerifiedDate: string | null;
  sourceUrl: string;
  reviewNotes: string | null;
  eligibilityRules: Record<string, unknown>;
}

interface AuditLogItem {
  id: string;
  actorEmail: string | null;
  actorRole: string | null;
  action: string;
  entityType: string;
  createdAt: string;
}

export function AdminDashboardClient({
  initialSchemes,
  initialLogs,
}: {
  initialSchemes: AdminSchemeItem[];
  initialLogs: AuditLogItem[];
}) {
  const { toast } = useApp();
  const [schemes, setSchemes] = useState(initialSchemes);
  const [logs, setLogs] = useState(initialLogs);
  const [tab, setTab] = useState<"schemes" | "ai-draft" | "create" | "audit">("schemes");
  const [loading, setLoading] = useState(false);

  // AI Draft Generator state
  const [draftTitle, setDraftTitle] = useState("");
  const [draftUrl, setDraftUrl] = useState("https://myscheme.gov.in/");
  const [draftText, setDraftText] = useState("");

  // Manual scheme create state
  const [newScheme, setNewScheme] = useState({
    name: "",
    nameHi: "",
    department: "",
    departmentHi: "",
    level: "CENTRAL" as "CENTRAL" | "STATE",
    applicableState: "",
    categoryTag: "Social Welfare",
    description: "",
    descriptionHi: "",
    benefits: "",
    benefitsHi: "",
    eligibilitySummary: "",
    eligibilitySummaryHi: "",
    maxAnnualIncome: "250000",
    officialApplicationUrl: "https://myscheme.gov.in/",
    sourceUrl: "https://myscheme.gov.in/",
    verificationStatus: "DEMO_RECORD" as "VERIFIED" | "DEMO_RECORD",
    publicationStatus: "PUBLISHED" as "DRAFT" | "PUBLISHED",
  });

  async function reloadData() {
    const [sRes, lRes] = await Promise.all([
      fetch("/api/schemes?all=true"),
      fetch("/api/admin/audit-logs"),
    ]);
    if (sRes.ok) {
      const sData = await sRes.json();
      setSchemes(sData.schemes);
    }
    if (lRes.ok) {
      const lData = await lRes.json();
      setLogs(lData.auditLogs);
    }
  }

  async function handlePublishOrReview(
    scheme: AdminSchemeItem,
    publicationStatus: "PUBLISHED" | "ARCHIVED",
    verificationStatus?: "VERIFIED" | "DEMO_RECORD"
  ) {
    setLoading(true);
    const res = await fetch(`/api/schemes/${scheme.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        publicationStatus,
        ...(verificationStatus ? { verificationStatus } : {}),
        changeSummary:
          publicationStatus === "PUBLISHED"
            ? `Admin approved and published v${scheme.version}`
            : `Admin archived scheme v${scheme.version}`,
      }),
    });
    setLoading(false);

    if (res.ok) {
      toast({
        title:
          publicationStatus === "PUBLISHED"
            ? "Scheme approved & published"
            : "Scheme archived",
        description:
          publicationStatus === "PUBLISHED"
            ? "All households have been re-evaluated and notified of new matches."
            : undefined,
        variant: "success",
      });
      await reloadData();
    }
  }

  async function handleBumpRuleVersion(scheme: AdminSchemeItem) {
    setLoading(true);
    const currentRules = { ...(scheme.eligibilityRules || {}) };
    const res = await fetch(`/api/schemes/${scheme.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eligibilityRules: currentRules,
        publicationStatus: "PUBLISHED",
        verificationStatus: "VERIFIED",
        changeSummary: `Rule verification & re-evaluation v${scheme.version + 1}`,
      }),
    });
    setLoading(false);
    if (res.ok) {
      toast({
        title: `Published rule v${scheme.version + 1}`,
        description: "Re-evaluated all households and queued match alerts.",
        variant: "success",
      });
      await reloadData();
    }
  }

  async function handleGenerateAiDraft(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/ai/draft-scheme", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: draftTitle,
        sourceUrl: draftUrl,
        guidelineText: draftText,
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      toast({ title: "Draft generation failed", description: data.error, variant: "error" });
      return;
    }
    toast({
      title: "AI Draft created for Human Review",
      description: "Inspect and approve in the Schemes Queue before publishing.",
      variant: "success",
    });
    setDraftTitle("");
    setDraftText("");
    setTab("schemes");
    await reloadData();
  }

  async function handleCreateManualScheme(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/schemes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newScheme,
        applicableState: newScheme.level === "STATE" ? newScheme.applicableState : null,
        eligibilityRules: newScheme.maxAnnualIncome
          ? { requireIncomeKnown: true, maxAnnualIncome: Number(newScheme.maxAnnualIncome) }
          : {},
        requiredDocuments: ["AADHAAR", "BANK_PASSBOOK", "INCOME_CERTIFICATE"],
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      toast({ title: "Create failed", description: data.error, variant: "error" });
      return;
    }
    toast({ title: "Scheme created", variant: "success" });
    setTab("schemes");
    await reloadData();
  }

  const pendingDrafts = schemes.filter((s) => s.publicationStatus === "PENDING_REVIEW");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Badge variant="navy">
            <Shield className="h-3 w-3" />
            Admin Governance Console
          </Badge>
          <h1 className="mt-2 text-2xl font-bold text-[#0F2942] sm:text-3xl">
            Scheme Rule Publishing &amp; Human Review
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage verified rules, review AI-generated drafts before publication, and audit system events.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ["schemes", `Schemes (${schemes.length})`],
              ["ai-draft", "AI Rule Drafter"],
              ["create", "+ Add Scheme"],
              ["audit", "Audit Logs"],
            ] as const
          ).map(([id, label]) => (
            <Button
              key={id}
              variant={tab === id ? "primary" : "outline"}
              size="sm"
              onClick={() => setTab(id)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      {pendingDrafts.length > 0 && tab === "schemes" && (
        <Card className="border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900">
          <strong>Human Review Required:</strong> {pendingDrafts.length} AI-generated scheme draft(s)
          are awaiting verification before publication.
        </Card>
      )}

      {tab === "schemes" && (
        <div className="space-y-3">
          {schemes.map((s) => (
            <Card key={s.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        s.publicationStatus === "PUBLISHED"
                          ? "success"
                          : s.publicationStatus === "PENDING_REVIEW"
                          ? "warning"
                          : "neutral"
                      }
                    >
                      {s.publicationStatus.replaceAll("_", " ")}
                    </Badge>
                    <Badge variant={s.verificationStatus === "VERIFIED" ? "navy" : "warning"}>
                      {s.verificationStatus === "VERIFIED" ? "Verified Source" : "Demo Record"}
                    </Badge>
                    <Badge variant="neutral">v{s.version}</Badge>
                    {s.aiGeneratedDraft && (
                      <Badge variant="info">
                        <Sparkles className="h-3 w-3" />
                        AI Draft
                      </Badge>
                    )}
                  </div>
                  <h2 className="mt-2 text-base font-bold text-[#0F2942]">{s.name}</h2>
                  <p className="text-xs text-slate-500">
                    {s.department} • Verified: {formatDate(s.lastVerifiedDate)} •{" "}
                    <a
                      href={s.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#059669] underline"
                    >
                      Source Link
                    </a>
                  </p>
                  {s.reviewNotes && (
                    <p className="mt-1.5 text-xs text-amber-800">{s.reviewNotes}</p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {s.publicationStatus !== "PUBLISHED" && (
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={loading}
                      onClick={() => handlePublishOrReview(s, "PUBLISHED", "VERIFIED")}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve &amp; Publish
                    </Button>
                  )}
                  {s.publicationStatus === "PUBLISHED" && (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={loading}
                      onClick={() => handleBumpRuleVersion(s)}
                    >
                      <History className="h-3.5 w-3.5" />
                      Verify &amp; Re-evaluate (v{s.version + 1})
                    </Button>
                  )}
                  {s.publicationStatus !== "ARCHIVED" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={loading}
                      onClick={() => handlePublishOrReview(s, "ARCHIVED")}
                    >
                      <XCircle className="h-3.5 w-3.5 text-red-500" />
                      Archive
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === "ai-draft" && (
        <Card className="p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#0F2942]">
            <Sparkles className="h-5 w-5 text-[#059669]" />
            AI Scheme Rule Draft Generator (Human Approval Required)
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Paste official circular or guideline text. AI extracts candidate rules into a{" "}
            <strong>PENDING_REVIEW</strong> draft—never published automatically.
          </p>
          <form onSubmit={handleGenerateAiDraft} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Scheme Title
                </label>
                <Input
                  required
                  placeholder="e.g. State Rural Solar Pump Grant"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Official Source URL
                </label>
                <Input
                  type="url"
                  required
                  value={draftUrl}
                  onChange={(e) => setDraftUrl(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Guideline Text
              </label>
              <Textarea
                required
                rows={5}
                placeholder="Paste eligibility text (e.g. Rural farmers with annual income below Rs. 2,50,000...)"
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
              />
            </div>
            <Button type="submit" variant="secondary" disabled={loading}>
              <Sparkles className="h-4 w-4" />
              {loading ? "Generating Draft..." : "Generate Pending-Review Draft"}
            </Button>
          </form>
        </Card>
      )}

      {tab === "create" && (
        <Card className="p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#0F2942]">
            <FilePlus2 className="h-5 w-5 text-[#059669]" />
            Create Scheme Manually
          </h2>
          <form onSubmit={handleCreateManualScheme} className="mt-5 grid gap-4 sm:grid-cols-2">
            <Input
              required
              placeholder="Scheme Name (English)"
              value={newScheme.name}
              onChange={(e) => setNewScheme({ ...newScheme, name: e.target.value })}
            />
            <Input
              required
              placeholder="Scheme Name (Hindi)"
              value={newScheme.nameHi}
              onChange={(e) => setNewScheme({ ...newScheme, nameHi: e.target.value })}
            />
            <Input
              required
              placeholder="Department (English)"
              value={newScheme.department}
              onChange={(e) => setNewScheme({ ...newScheme, department: e.target.value })}
            />
            <Input
              required
              placeholder="Department (Hindi)"
              value={newScheme.departmentHi}
              onChange={(e) => setNewScheme({ ...newScheme, departmentHi: e.target.value })}
            />
            <Select
              value={newScheme.level}
              onChange={(e) =>
                setNewScheme({ ...newScheme, level: e.target.value as "CENTRAL" | "STATE" })
              }
            >
              <option value="CENTRAL">Central Scheme</option>
              <option value="STATE">State Scheme</option>
            </Select>
            <Input
              placeholder="Applicable State (if State scheme)"
              value={newScheme.applicableState}
              onChange={(e) => setNewScheme({ ...newScheme, applicableState: e.target.value })}
            />
            <Textarea
              required
              placeholder="Description (English)"
              value={newScheme.description}
              onChange={(e) => setNewScheme({ ...newScheme, description: e.target.value })}
            />
            <Textarea
              required
              placeholder="Description (Hindi)"
              value={newScheme.descriptionHi}
              onChange={(e) => setNewScheme({ ...newScheme, descriptionHi: e.target.value })}
            />
            <Input
              required
              placeholder="Benefits (English)"
              value={newScheme.benefits}
              onChange={(e) => setNewScheme({ ...newScheme, benefits: e.target.value })}
            />
            <Input
              required
              placeholder="Benefits (Hindi)"
              value={newScheme.benefitsHi}
              onChange={(e) => setNewScheme({ ...newScheme, benefitsHi: e.target.value })}
            />
            <Input
              required
              placeholder="Eligibility Summary (English)"
              value={newScheme.eligibilitySummary}
              onChange={(e) => setNewScheme({ ...newScheme, eligibilitySummary: e.target.value })}
            />
            <Input
              required
              placeholder="Eligibility Summary (Hindi)"
              value={newScheme.eligibilitySummaryHi}
              onChange={(e) =>
                setNewScheme({ ...newScheme, eligibilitySummaryHi: e.target.value })
              }
            />
            <Input
              type="number"
              placeholder="Max Annual Income (₹)"
              value={newScheme.maxAnnualIncome}
              onChange={(e) => setNewScheme({ ...newScheme, maxAnnualIncome: e.target.value })}
            />
            <Select
              value={newScheme.verificationStatus}
              onChange={(e) =>
                setNewScheme({
                  ...newScheme,
                  verificationStatus: e.target.value as "VERIFIED" | "DEMO_RECORD",
                })
              }
            >
              <option value="DEMO_RECORD">Demo Scheme Record</option>
              <option value="VERIFIED">Verified Official Source</option>
            </Select>
            <Input
              type="url"
              required
              placeholder="Official Application URL"
              value={newScheme.officialApplicationUrl}
              onChange={(e) =>
                setNewScheme({ ...newScheme, officialApplicationUrl: e.target.value })
              }
            />
            <Input
              type="url"
              required
              placeholder="Official Source URL"
              value={newScheme.sourceUrl}
              onChange={(e) => setNewScheme({ ...newScheme, sourceUrl: e.target.value })}
            />
            <div className="sm:col-span-2 flex justify-end">
              <Button type="submit" variant="primary" disabled={loading}>
                Save &amp; Publish Scheme
              </Button>
            </div>
          </form>
        </Card>
      )}

      {tab === "audit" && (
        <Card className="p-6">
          <h2 className="text-base font-bold text-[#0F2942]">System Audit Logs</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-4">Action</th>
                  <th className="py-2 pr-4">Entity</th>
                  <th className="py-2 pr-4">Actor</th>
                  <th className="py-2">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id} className="border-b border-slate-100">
                    <td className="py-2.5 pr-4 font-semibold text-slate-800">{l.action}</td>
                    <td className="py-2.5 pr-4 text-slate-600">{l.entityType}</td>
                    <td className="py-2.5 pr-4 text-slate-600">
                      {l.actorEmail || "system"} ({l.actorRole || "—"})
                    </td>
                    <td className="py-2.5 text-slate-500">{formatDate(l.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
