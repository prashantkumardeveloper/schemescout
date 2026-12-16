"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  FileWarning,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useApp } from "@/components/providers/LanguageProvider";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

interface DashboardOverviewProps {
  stats: {
    householdsCount: number;
    totalMembers: number;
    eligibleCount: number;
    potentialCount: number;
    notEligibleCount: number;
    missingDocsCount: number;
    appsInProgress: number;
    appsApproved: number;
  };
  applicationBreakdown: Array<{ name: string; count: number }>;
  upcomingDeadlines: Array<{
    id: string;
    slug: string;
    name: string;
    nameHi: string;
    deadline: string;
  }>;
  recentActivity: Array<{
    id: string;
    action: string;
    entityType: string;
    createdAt: string;
  }>;
}

export function DashboardOverviewClient({
  stats,
  applicationBreakdown,
  upcomingDeadlines,
  recentActivity,
}: DashboardOverviewProps) {
  const { lang, t } = useApp();

  const eligibilityChartData = [
    {
      name: lang === "hi" ? "पात्र" : "Eligible",
      value: stats.eligibleCount,
      color: "#059669",
    },
    {
      name: lang === "hi" ? "दस्तावेज़ शेष" : "Missing Docs",
      value: stats.potentialCount,
      color: "#d97706",
    },
    {
      name: lang === "hi" ? "पात्र नहीं" : "Not Eligible",
      value: stats.notEligibleCount,
      color: "#64748b",
    },
  ];

  const kpis = [
    {
      label: t.dashboard.totalMembers,
      value: stats.totalMembers,
      icon: Users,
      accent: "text-[#0F2942] bg-[#0F2942]/10",
      href: "/dashboard/households",
    },
    {
      label: t.dashboard.eligibleSchemes,
      value: stats.eligibleCount,
      icon: CheckCircle2,
      accent: "text-emerald-700 bg-emerald-100",
      href: "/dashboard/eligibility",
    },
    {
      label: t.dashboard.missingDocs,
      value: stats.missingDocsCount,
      icon: FileWarning,
      accent: "text-amber-700 bg-amber-100",
      href: "/dashboard/documents",
    },
    {
      label: t.dashboard.appsInProgress,
      value: stats.appsInProgress,
      icon: ClipboardList,
      accent: "text-sky-700 bg-sky-100",
      href: "/dashboard/applications",
    },
    {
      label: t.dashboard.approvedApps,
      value: stats.appsApproved,
      icon: CheckCircle2,
      accent: "text-emerald-700 bg-emerald-50",
      href: "/dashboard/applications",
    },
    {
      label: t.dashboard.potentiallyEligible,
      value: stats.potentialCount,
      icon: AlertTriangle,
      accent: "text-amber-700 bg-amber-50",
      href: "/dashboard/eligibility",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2942] sm:text-3xl">{t.dashboard.title}</h1>
          <p className="mt-1 text-sm text-slate-600">{t.dashboard.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/households">
            <Button variant="outline" size="sm">
              Manage Households ({stats.householdsCount})
            </Button>
          </Link>
          <Link href="/dashboard/eligibility">
            <Button variant="secondary" size="sm">
              Check Eligibility
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link key={kpi.label} href={kpi.href}>
              <Card className="flex items-center justify-between p-5 transition-shadow hover:shadow-md">
                <div>
                  <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                  <p className="mt-1 text-3xl font-bold text-[#0F2942]">{kpi.value}</p>
                </div>
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${kpi.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Recharts Visualizations */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-base font-bold text-[#0F2942]">
            {lang === "hi" ? "पात्रता वितरण" : "Scheme Eligibility Breakdown"}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Deterministic results across all published schemes
          </p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={eligibilityChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={88}
                  paddingAngle={4}
                >
                  {eligibilityChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 text-xs">
            {eligibilityChartData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-slate-700">
                  {item.name}: <strong>{item.value}</strong>
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-base font-bold text-[#0F2942]">
            {lang === "hi" ? "आवेदन स्थिति सारांश" : "Applications by Status"}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Manual application tracking pipeline
          </p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={applicationBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#0F2942" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Upcoming Deadlines & Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#0F2942]">
              <CalendarClock className="h-4 w-4 text-[#059669]" />
              {t.dashboard.upcomingDeadlines}
            </h2>
            <Link href="/schemes" className="text-xs font-semibold text-[#059669] hover:underline">
              View All
            </Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {upcomingDeadlines.length === 0 ? (
              <p className="text-sm text-slate-500">No upcoming deadlines recorded.</p>
            ) : (
              upcomingDeadlines.map((item) => (
                <Link
                  key={item.id}
                  href={`/schemes/${item.slug}`}
                  className="flex items-center justify-between rounded-xl border border-slate-200 p-3 hover:bg-slate-50"
                >
                  <span className="text-sm font-medium text-slate-800">
                    {lang === "hi" ? item.nameHi : item.name}
                  </span>
                  <Badge variant="warning">{formatDate(item.deadline)}</Badge>
                </Link>
              ))
            )}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-base font-bold text-[#0F2942]">{t.dashboard.recentActivity}</h2>
          <div className="mt-4 space-y-2.5">
            {recentActivity.length === 0 ? (
              <p className="text-sm text-slate-500">No recent activity logged yet.</p>
            ) : (
              recentActivity.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-semibold text-slate-800">
                      {log.action.replaceAll("_", " ")}
                    </span>
                    <span className="ml-2 text-slate-500">({log.entityType})</span>
                  </div>
                  <span className="text-slate-400">{formatDate(log.createdAt)}</span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
