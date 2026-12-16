"use client";

import { useState } from "react";
import type { DocumentCategory, DocumentStatus } from "@prisma/client";
import { AlertCircle, CheckCircle2, Download, FileText, Lock, Upload } from "lucide-react";
import { useApp } from "@/components/providers/LanguageProvider";
import { DOCUMENT_LABELS } from "@/lib/eligibility/engine";
import { Badge, Button, Card, Input, Select } from "@/components/ui/primitives";

interface DocRecord {
  id: string;
  householdId: string;
  category: DocumentCategory;
  title: string;
  status: DocumentStatus;
  fileName: string | null;
  notes: string | null;
  household: { id: string; householdName: string };
}

interface HouseholdOption {
  id: string;
  householdName: string;
}

const ALL_CATEGORIES: DocumentCategory[] = [
  "AADHAAR",
  "PAN",
  "RATION_CARD",
  "INCOME_CERTIFICATE",
  "CASTE_CERTIFICATE",
  "DOMICILE_CERTIFICATE",
  "BANK_PASSBOOK",
  "EDUCATIONAL_CERTIFICATES",
  "DISABILITY_CERTIFICATE",
  "OTHER",
];

export function DocumentsClient({
  initialDocuments,
  households,
}: {
  initialDocuments: DocRecord[];
  households: HouseholdOption[];
}) {
  const { lang, toast } = useApp();
  const [documents, setDocuments] = useState<DocRecord[]>(initialDocuments);
  const [selectedHouseholdId, setSelectedHouseholdId] = useState<string>(households[0]?.id ?? "");
  const [category, setCategory] = useState<DocumentCategory>("INCOME_CERTIFICATE");
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState<DocumentStatus>("AVAILABLE");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const visibleDocs = documents.filter(
    (d) => !selectedHouseholdId || d.householdId === selectedHouseholdId
  );

  const availableSet = new Set(
    visibleDocs.filter((d) => d.status === "AVAILABLE").map((d) => d.category)
  );
  const missingChecklist = ALL_CATEGORIES.filter((c) => !availableSet.has(c));

  async function refreshDocs() {
    const res = await fetch("/api/documents");
    if (res.ok) {
      const data = await res.json();
      setDocuments(data.documents);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedHouseholdId) return;
    setSubmitting(true);

    const formData = new FormData();
    formData.append("householdId", selectedHouseholdId);
    formData.append("category", category);
    formData.append("title", title || DOCUMENT_LABELS[category].en);
    formData.append("status", file ? "AVAILABLE" : status);
    if (notes) formData.append("notes", notes);
    if (file) formData.append("file", file);

    const res = await fetch("/api/documents", { method: "POST", body: formData });
    const data = await res.json();
    setSubmitting(false);

    if (!res.ok) {
      toast({ title: "Document save failed", description: data.error, variant: "error" });
      return;
    }

    toast({
      title: "Document inventory updated",
      description: "Scheme eligibility re-evaluated automatically.",
      variant: "success",
    });
    setTitle("");
    setNotes("");
    setFile(null);
    await refreshDocs();
  }

  async function toggleStatus(doc: DocRecord, nextStatus: DocumentStatus) {
    const res = await fetch(`/api/documents/${doc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      toast({ title: "Status updated", variant: "success" });
      await refreshDocs();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2942]">Private Document Inventory</h1>
          <p className="mt-1 text-sm text-slate-600">
            Track availability, upload private supporting files (PDF/JPG/PNG up to 5 MB), and view guidance for missing certificates.
          </p>
        </div>
        {households.length > 0 && (
          <div className="w-64">
            <Select
              value={selectedHouseholdId}
              onChange={(e) => setSelectedHouseholdId(e.target.value)}
            >
              {households.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.householdName}
                </option>
              ))}
            </Select>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 flex items-center gap-2">
        <Lock className="h-4 w-4 text-[#059669]" />
        Uploaded documents are stored privately outside public web directories and are only accessible via authenticated RBAC downloads.
      </div>

      {/* Add / Upload Document Form */}
      <Card className="p-6">
        <h2 className="text-base font-bold text-[#0F2942]">Add or Upload Document</h2>
        <form onSubmit={handleSubmit} className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Category</label>
            <Select
              value={category}
              onChange={(e) => setCategory(e.target.value as DocumentCategory)}
            >
              {ALL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {lang === "hi" ? DOCUMENT_LABELS[cat].hi : DOCUMENT_LABELS[cat].en}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Document Title</label>
            <Input
              placeholder={DOCUMENT_LABELS[category].en}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Availability</label>
            <Select
              value={status}
              onChange={(e) => setStatus(e.target.value as DocumentStatus)}
            >
              <option value="AVAILABLE">Available</option>
              <option value="MISSING">Missing</option>
              <option value="PENDING">Application Pending</option>
              <option value="EXPIRED">Expired</option>
            </Select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Upload File (Optional, Private)
            </label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="block w-full text-xs text-slate-600 file:mr-2 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-slate-800 hover:file:bg-slate-200"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <Input
              placeholder="Notes (e.g. Issued in 2026 or renewal required)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <Button type="submit" variant="secondary" disabled={submitting || !selectedHouseholdId}>
            <Upload className="h-4 w-4" />
            {submitting ? "Saving..." : "Save Document"}
          </Button>
        </form>
      </Card>

      {/* Current Inventory */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <h2 className="text-base font-bold text-[#0F2942]">
            Recorded Documents ({visibleDocs.length})
          </h2>
          {visibleDocs.map((doc) => (
            <Card key={doc.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="flex items-start gap-3">
                <div
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    doc.status === "AVAILABLE"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {doc.status === "AVAILABLE" ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : (
                    <AlertCircle className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{doc.title}</p>
                  <p className="text-xs text-slate-500">
                    {lang === "hi"
                      ? DOCUMENT_LABELS[doc.category].hi
                      : DOCUMENT_LABELS[doc.category].en}
                    {doc.fileName ? ` • File: ${doc.fileName}` : ""}
                  </p>
                  {doc.notes && <p className="mt-0.5 text-xs text-slate-600">{doc.notes}</p>}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Select
                  className="h-8 w-32 text-xs"
                  value={doc.status}
                  onChange={(e) => toggleStatus(doc, e.target.value as DocumentStatus)}
                >
                  <option value="AVAILABLE">Available</option>
                  <option value="MISSING">Missing</option>
                  <option value="PENDING">Pending</option>
                  <option value="EXPIRED">Expired</option>
                </Select>

                {doc.fileName && (
                  <a
                    href={`/api/documents/${doc.id}/download`}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-300 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </a>
                )}
              </div>
            </Card>
          ))}
        </div>

        {/* Missing Document Checklist & Where to Obtain Guidance */}
        <div className="space-y-3 lg:col-span-5">
          <h2 className="text-base font-bold text-[#0F2942]">
            Missing Certificate Checklist &amp; Guidance ({missingChecklist.length})
          </h2>
          {missingChecklist.length === 0 ? (
            <Card className="p-5 text-sm text-emerald-800 bg-emerald-50 border-emerald-200">
              All 10 standard document categories are marked Available!
            </Card>
          ) : (
            missingChecklist.map((cat) => (
              <Card key={cat} className="p-4">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <FileText className="h-4 w-4 text-amber-600" />
                    {lang === "hi" ? DOCUMENT_LABELS[cat].hi : DOCUMENT_LABELS[cat].en}
                  </span>
                  <Badge variant="warning">Missing</Badge>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {lang === "hi"
                    ? DOCUMENT_LABELS[cat].whereToObtainHi
                    : DOCUMENT_LABELS[cat].whereToObtainEn}
                </p>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
