"use client";

import { useState } from "react";
import type { ApplicationStatus } from "@prisma/client";
import { ClipboardList, Plus, ShieldAlert, Trash2 } from "lucide-react";
import { useApp } from "@/components/providers/LanguageProvider";
import { Badge, Button, Card, EmptyState, Input, Select, Textarea } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

interface ApplicationItem {
  id: string;
  householdId: string;
  schemeId: string;
  status: ApplicationStatus;
  referenceNumber: string | null;
  appliedDate: string | null;
  nextAction: string | null;
  nextActionDate: string | null;
  notes: string | null;
  lastUpdatedDate: string;
  scheme: { id: string; name: string; nameHi: string; slug: string };
  household: { id: string; householdName: string };
}

const STATUSES: ApplicationStatus[] = [
  "NOT_STARTED",
  "DOCUMENTS_PENDING",
  "READY_TO_APPLY",
  "SUBMITTED",
  "UNDER_REVIEW",
  "APPROVED",
  "REJECTED",
];

export function ApplicationsClient({
  initialApplications,
  households,
  schemes,
}: {
  initialApplications: ApplicationItem[];
  households: Array<{ id: string; householdName: string }>;
  schemes: Array<{ id: string; name: string }>;
}) {
  const { lang, t, toast } = useApp();
  const [applications, setApplications] = useState<ApplicationItem[]>(initialApplications);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    householdId: households[0]?.id ?? "",
    schemeId: schemes[0]?.id ?? "",
    status: "NOT_STARTED" as ApplicationStatus,
    referenceNumber: "",
    appliedDate: "",
    nextAction: "",
    notes: "",
  });

  async function refreshApps() {
    const res = await fetch("/api/applications");
    if (res.ok) {
      const data = await res.json();
      setApplications(data.applications);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        referenceNumber: form.referenceNumber || null,
        appliedDate: form.appliedDate || null,
        nextAction: form.nextAction || null,
        notes: form.notes || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast({ title: "Save failed", description: data.error, variant: "error" });
      return;
    }
    toast({ title: "Application saved", variant: "success" });
    setShowForm(false);
    await refreshApps();
  }

  async function handleStatusChange(appId: string, nextStatus: ApplicationStatus) {
    const res = await fetch(`/api/applications/${appId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      toast({ title: "Application status updated", variant: "success" });
      await refreshApps();
    }
  }

  async function handleDelete(appId: string) {
    const res = await fetch(`/api/applications/${appId}`, { method: "DELETE" });
    if (res.ok) {
      toast({ title: "Application removed", variant: "info" });
      await refreshApps();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2942]">Application Tracker</h1>
          <p className="mt-1 text-sm text-slate-600">
            Record scheme application reference numbers, manual statuses, dates, and next required actions.
          </p>
        </div>
        <Button variant="secondary" onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4" />
          Add Application
        </Button>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900 flex items-center gap-2">
        <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
        SchemeScout does not fetch live government portal status without an authorized official API. Keep your portal reference number and manual milestones updated here.
      </div>

      {showForm && (
        <Card className="p-6">
          <h2 className="text-base font-bold text-[#0F2942]">Track a Scheme Application</h2>
          <form onSubmit={handleSave} className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Household</label>
              <Select
                value={form.householdId}
                onChange={(e) => setForm({ ...form, householdId: e.target.value })}
              >
                {households.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.householdName}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Scheme</label>
              <Select
                value={form.schemeId}
                onChange={(e) => setForm({ ...form, schemeId: e.target.value })}
              >
                {schemes.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Status</label>
              <Select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as ApplicationStatus })}
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {t.status[st]}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Reference Number (Optional)
              </label>
              <Input
                placeholder="e.g. PMK-2026-88412"
                value={form.referenceNumber}
                onChange={(e) => setForm({ ...form, referenceNumber: e.target.value })}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Applied Date (Optional)
              </label>
              <Input
                type="date"
                value={form.appliedDate}
                onChange={(e) => setForm({ ...form, appliedDate: e.target.value })}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Next Required Action
              </label>
              <Input
                placeholder="e.g. Upload Income Certificate"
                value={form.nextAction}
                onChange={(e) => setForm({ ...form, nextAction: e.target.value })}
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="mb-1 block text-xs font-semibold text-slate-700">Notes</label>
              <Textarea
                rows={2}
                placeholder="Notes or CSC submission details..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={!form.householdId}>
                Save Application
              </Button>
            </div>
          </form>
        </Card>
      )}

      {applications.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-6 w-6" />}
          title="No applications tracked yet"
          description="Add a scheme from Eligibility Results or click Add Application above."
        />
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            <Card key={app.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="navy">{app.household.householdName}</Badge>
                    {app.referenceNumber && (
                      <Badge variant="neutral">Ref: {app.referenceNumber}</Badge>
                    )}
                    <Badge
                      variant={
                        app.status === "APPROVED"
                          ? "success"
                          : app.status === "REJECTED"
                          ? "danger"
                          : app.status === "DOCUMENTS_PENDING"
                          ? "warning"
                          : "info"
                      }
                    >
                      {t.status[app.status]}
                    </Badge>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-[#0F2942]">
                    {lang === "hi" ? app.scheme.nameHi : app.scheme.name}
                  </h3>
                  {app.nextAction && (
                    <p className="mt-1 text-xs font-medium text-emerald-800">
                      Next Action: {app.nextAction}
                    </p>
                  )}
                  {app.notes && <p className="mt-1 text-xs text-slate-600">{app.notes}</p>}
                  <p className="mt-2 text-[11px] text-slate-400">
                    Applied: {formatDate(app.appliedDate)} • Updated: {formatDate(app.lastUpdatedDate)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Select
                    className="h-9 w-44 text-xs"
                    value={app.status}
                    onChange={(e) =>
                      handleStatusChange(app.id, e.target.value as ApplicationStatus)
                    }
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {t.status[st]}
                      </option>
                    ))}
                  </Select>
                  <button
                    type="button"
                    onClick={() => handleDelete(app.id)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    title="Delete application"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
