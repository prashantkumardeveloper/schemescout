"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Calendar, CheckCircle2, ExternalLink, Search, ShieldAlert } from "lucide-react";
import { useApp } from "@/components/providers/LanguageProvider";
import { Badge, Button, Card, EmptyState, Input, Select } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

export interface PublicSchemeCard {
  id: string;
  slug: string;
  name: string;
  nameHi: string;
  description: string;
  descriptionHi: string;
  department: string;
  departmentHi: string;
  level: "CENTRAL" | "STATE";
  applicableState: string | null;
  categoryTag: string;
  benefits: string;
  benefitsHi: string;
  verificationStatus: "VERIFIED" | "DEMO_RECORD";
  lastVerifiedDate: string | null;
  version: number;
  applicationDeadline: string | null;
  officialApplicationUrl: string;
}

export function SchemeCatalogClient({
  schemes,
  initialQuery = "",
}: {
  schemes: PublicSchemeCard[];
  initialQuery?: string;
}) {
  const { lang, t } = useApp();
  const [query, setQuery] = useState(initialQuery);
  const [levelFilter, setLevelFilter] = useState<string>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [verificationFilter, setVerificationFilter] = useState<string>("ALL");

  const categories = useMemo(
    () => Array.from(new Set(schemes.map((s) => s.categoryTag))).sort(),
    [schemes]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return schemes.filter((s) => {
      if (levelFilter !== "ALL" && s.level !== levelFilter) return false;
      if (categoryFilter !== "ALL" && s.categoryTag !== categoryFilter) return false;
      if (verificationFilter !== "ALL" && s.verificationStatus !== verificationFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.nameHi.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q) ||
        s.categoryTag.toLowerCase().includes(q) ||
        (s.applicableState ?? "").toLowerCase().includes(q)
      );
    });
  }, [schemes, query, levelFilter, categoryFilter, verificationFilter]);

  return (
    <div className="space-y-6">
      <Card className="p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                lang === "hi"
                  ? "नाम, विभाग, राज्य या श्रेणी से खोजें..."
                  : "Search by scheme name, state, department, or keyword..."
              }
              className="pl-9"
            />
          </div>
          <Select value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)}>
            <option value="ALL">{lang === "hi" ? "सभी स्तर (केंद्र/राज्य)" : "All Levels (Central & State)"}</option>
            <option value="CENTRAL">Central Schemes</option>
            <option value="STATE">State Schemes</option>
          </Select>
          <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="ALL">{lang === "hi" ? "सभी श्रेणियाँ" : "All Categories"}</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </Select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span>Filter source type:</span>
            {(["ALL", "VERIFIED", "DEMO_RECORD"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVerificationFilter(v)}
                className={`rounded-full px-2.5 py-1 font-medium ${
                  verificationFilter === v
                    ? "bg-[#0F2942] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {v === "ALL" ? "All" : v === "VERIFIED" ? "Verified Official" : "Demo Records"}
              </button>
            ))}
          </div>
          <span>
            Showing <strong>{filtered.length}</strong> of {schemes.length} schemes
          </span>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" />}
          title="No matching schemes found"
          description="Try clearing your search query or switching level/category filters."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setLevelFilter("ALL");
                setCategoryFilter("ALL");
                setVerificationFilter("ALL");
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => (
            <Card key={s.id} className="flex flex-col justify-between p-5 transition-shadow hover:shadow-md">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <Badge variant={s.level === "CENTRAL" ? "navy" : "info"}>
                    {s.level === "CENTRAL" ? "Central" : `State: ${s.applicableState ?? "Regional"}`}
                  </Badge>
                  {s.verificationStatus === "VERIFIED" ? (
                    <Badge variant="success">
                      <CheckCircle2 className="h-3 w-3" />
                      {t.common.verifiedBadge}
                    </Badge>
                  ) : (
                    <Badge variant="warning">
                      <ShieldAlert className="h-3 w-3" />
                      {t.common.demoBadge}
                    </Badge>
                  )}
                </div>

                <h3 className="mt-3 text-base font-bold text-[#0F2942]">
                  {lang === "hi" ? s.nameHi : s.name}
                </h3>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  {lang === "hi" ? s.departmentHi : s.department}
                </p>
                <p className="mt-2.5 line-clamp-3 text-sm text-slate-600">
                  {lang === "hi" ? s.descriptionHi : s.description}
                </p>

                <div className="mt-3 rounded-xl bg-emerald-50/70 px-3 py-2 text-xs text-emerald-950">
                  <strong>{lang === "hi" ? "लाभ:" : "Benefits:"}</strong>{" "}
                  {lang === "hi" ? s.benefitsHi : s.benefits}
                </div>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <div className="mb-3 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Rule v{s.version}</span>
                  {s.applicationDeadline ? (
                    <span className="inline-flex items-center gap-1 text-amber-700">
                      <Calendar className="h-3 w-3" />
                      Due {formatDate(s.applicationDeadline)}
                    </span>
                  ) : (
                    <span>Open Year-Round</span>
                  )}
                </div>

                <div className="flex gap-2">
                  <Link href={`/schemes/${s.slug}`} className="flex-1">
                    <Button variant="primary" size="sm" className="w-full">
                      {t.common.viewDetails}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                  <a
                    href={s.officialApplicationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center justify-center rounded-lg border border-slate-300 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    title="Official Website"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
