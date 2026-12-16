"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, ClipboardList, FileWarning, Search, Users } from "lucide-react";
import { Badge, Button, Card, EmptyState, Input } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";
import { useApp } from "@/components/providers/LanguageProvider";

interface OperatorHousehold {
  id: string;
  householdName: string;
  state: string;
  district: string;
  pinCode: string;
  annualIncomeRange: string;
  followUpStatus: string | null;
  followUpNotes: string | null;
  nextFollowUpDate: string | null;
  owner: { name: string; email: string; phone: string | null };
  members: Array<{ id: string; name: string }>;
  documents: Array<{ id: string; category: string; title: string; status: string }>;
  applications: Array<{
    id: string;
    status: string;
    referenceNumber: string | null;
    scheme: { name: string };
  }>;
  eligibilityEvaluations: Array<{
    id: string;
    status: string;
    scheme: { name: string };
  }>;
}

interface AuditEntry {
  id: string;
  actorEmail: string | null;
  actorRole: string | null;
  action: string;
  entityType: string;
  createdAt: string;
}

export function OperatorDashboardClient({
  households,
  auditLogs,
}: {
  households: OperatorHousehold[];
  auditLogs: AuditEntry[];
}) {
  const { toast } = useApp();
  const [search, setSearch] = useState("");
  const [items, setItems] = useState(households);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (h) =>
        h.householdName.toLowerCase().includes(q) ||
        h.district.toLowerCase().includes(q) ||
        h.state.toLowerCase().includes(q) ||
        h.pinCode.includes(q) ||
        h.owner.name.toLowerCase().includes(q)
    );
  }, [items, search]);

  async function handleFollowUpDone(householdId: string) {
    const res = await fetch(`/api/households/${householdId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        followUpStatus: "Follow-up Completed",
        followUpNotes: "Reviewed with household at CSC desk.",
      }),
    });
    if (res.ok) {
      setItems((prev) =>
        prev.map((h) =>
          h.id === householdId ? { ...h, followUpStatus: "Follow-up Completed" } : h
        )
      );
      toast({ title: "Follow-up updated", variant: "success" });
    }
  }

  const pendingFollowUps = items.filter(
    (h) => h.followUpStatus && h.followUpStatus !== "Follow-up Completed"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Badge variant="navy">CSC / NGO Operator Workspace</Badge>
          <h1 className="mt-2 text-2xl font-bold text-[#0F2942] sm:text-3xl">
            Assigned Households &amp; Follow-up Queue
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Access strictly restricted to households assigned to or authorized for your operator account.
          </p>
        </div>
        <Link href="/dashboard/households">
          <Button variant="secondary">+ Register Assisted Household</Button>
        </Link>
      </div>

      {/* Summary metrics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs font-medium text-slate-500">Assigned Households</p>
          <p className="mt-1 text-3xl font-bold text-[#0F2942]">{items.length}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-medium text-slate-500">Pending Follow-ups</p>
          <p className="mt-1 text-3xl font-bold text-amber-600">{pendingFollowUps}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-medium text-slate-500">Total Active Applications</p>
          <p className="mt-1 text-3xl font-bold text-[#059669]">
            {items.reduce((sum, h) => sum + h.applications.length, 0)}
          </p>
        </Card>
      </div>

      {/* Search bar */}
      <Card className="p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search assigned families by name, district, state, PIN code, or head of household..."
            className="pl-9"
          />
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No assigned households match"
          description="Only households explicitly assigned to your operator account are visible here."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((h) => {
            const eligible = h.eligibilityEvaluations.filter((e) => e.status === "ELIGIBLE").length;
            const potential = h.eligibilityEvaluations.filter(
              (e) => e.status === "POTENTIALLY_ELIGIBLE_MISSING_DOCS"
            ).length;
            const missingDocs = h.documents.filter((d) => d.status !== "AVAILABLE");

            return (
              <Card key={h.id} className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-[#0F2942]">{h.householdName}</h2>
                      <Badge variant="neutral">{h.members.length} Members</Badge>
                      {h.followUpStatus && (
                        <Badge
                          variant={
                            h.followUpStatus === "Follow-up Completed" ? "success" : "warning"
                          }
                        >
                          {h.followUpStatus}
                        </Badge>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Head: {h.owner.name} ({h.owner.email}) • {h.district}, {h.state} – {h.pinCode} •{" "}
                      {h.annualIncomeRange}
                    </p>
                    {h.followUpNotes && (
                      <p className="mt-1.5 text-xs text-amber-800">
                        Follow-up Note: {h.followUpNotes}{" "}
                        {h.nextFollowUpDate ? `(Due ${formatDate(h.nextFollowUpDate)})` : ""}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link href="/dashboard/eligibility">
                      <Button variant="outline" size="sm">
                        Eligibility ({eligible} / {potential})
                      </Button>
                    </Link>
                    {h.followUpStatus !== "Follow-up Completed" && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleFollowUpDone(h.id)}
                      >
                        Mark Follow-up Done
                      </Button>
                    )}
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3 text-xs">
                  <div className="rounded-xl bg-emerald-50/70 p-3">
                    <p className="flex items-center gap-1.5 font-semibold text-emerald-900">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Eligibility Summary
                    </p>
                    <p className="mt-1 text-emerald-800">
                      {eligible} Ready • {potential} Missing Docs
                    </p>
                  </div>

                  <div className="rounded-xl bg-amber-50/70 p-3">
                    <p className="flex items-center gap-1.5 font-semibold text-amber-900">
                      <FileWarning className="h-3.5 w-3.5" />
                      Document Gaps ({missingDocs.length})
                    </p>
                    <p className="mt-1 text-amber-800">
                      {missingDocs.length === 0
                        ? "No missing documents"
                        : missingDocs.map((d) => d.title).join(", ")}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="flex items-center gap-1.5 font-semibold text-slate-800">
                      <ClipboardList className="h-3.5 w-3.5" />
                      Tracked Applications ({h.applications.length})
                    </p>
                    <p className="mt-1 text-slate-600">
                      {h.applications.length === 0
                        ? "None started yet"
                        : h.applications.map((a) => `${a.scheme.name} (${a.status})`).join("; ")}
                    </p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Operator Audit Trail */}
      <Card className="p-6">
        <h2 className="flex items-center gap-2 text-base font-bold text-[#0F2942]">
          <AlertTriangle className="h-4 w-4 text-[#059669]" />
          Operator Audit Logs
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4">Action</th>
                <th className="py-2 pr-4">Entity</th>
                <th className="py-2 pr-4">Actor</th>
                <th className="py-2">Date</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map((log) => (
                <tr key={log.id} className="border-b border-slate-100">
                  <td className="py-2.5 pr-4 font-semibold text-slate-800">{log.action}</td>
                  <td className="py-2.5 pr-4 text-slate-600">{log.entityType}</td>
                  <td className="py-2.5 pr-4 text-slate-600">
                    {log.actorEmail || "system"} ({log.actorRole || "—"})
                  </td>
                  <td className="py-2.5 text-slate-500">{formatDate(log.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
