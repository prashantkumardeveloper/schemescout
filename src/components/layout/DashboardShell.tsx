"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Bot,
  CheckCircle2,
  ClipboardList,
  FileText,
  Globe,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Shield,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { useApp } from "@/components/providers/LanguageProvider";
import type { SessionPayload } from "@/lib/auth";
import { siteConfig } from "@/config/site";

export function DashboardShell({
  user,
  children,
}: {
  user: SessionPayload;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, setLang, t } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { href: "/dashboard", label: t.nav.dashboard, icon: LayoutDashboard, exact: true },
    { href: "/dashboard/households", label: t.nav.households, icon: Home },
    { href: "/dashboard/documents", label: t.nav.documents, icon: FileText },
    { href: "/dashboard/eligibility", label: t.nav.eligibility, icon: CheckCircle2 },
    { href: "/dashboard/applications", label: t.nav.applications, icon: ClipboardList },
    { href: "/dashboard/assistant", label: t.nav.assistant, icon: Bot },
    { href: "/dashboard/notifications", label: t.nav.notifications, icon: Bell },
    { href: "/schemes", label: t.nav.schemes, icon: Search },
    ...(user.role === "OPERATOR" || user.role === "ADMIN"
      ? [{ href: "/operator", label: t.nav.operator, icon: Users }]
      : []),
    ...(user.role === "ADMIN"
      ? [{ href: "/admin", label: t.nav.admin, icon: Shield }]
      : []),
  ];

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0F2942] px-3 py-4 text-slate-200">
      <div>
        <Link href="/" className="mb-6 flex items-center gap-2.5 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <span className="text-base font-bold text-white">SchemeScout</span>
            <span className="block text-[10px] uppercase tracking-wider text-emerald-300">
              {user.role} Workspace
            </span>
          </div>
        </Link>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#059669] text-white shadow-sm"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-slate-700/70 pt-4">
        <div className="rounded-xl bg-white/5 px-3 py-2.5">
          <p className="truncate text-sm font-semibold text-white">{user.name}</p>
          <p className="truncate text-xs text-slate-400">{user.email}</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "hi" : "en")}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-2 text-xs font-medium text-white hover:bg-white/20"
          >
            <Globe className="h-3.5 w-3.5 text-emerald-300" />
            {lang === "en" ? "हिंदी" : "English"}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-red-500/20 hover:text-red-200"
            aria-label="Sign out"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
        <p className="px-1 text-[10px] text-slate-400">{siteConfig.developer.attribution}</p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-64 shrink-0 lg:block">{SidebarContent}</aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64">{SidebarContent}</div>
          <button
            type="button"
            aria-label="Close menu"
            className="flex-1 bg-slate-900/50"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100"
            aria-label="Open menu"
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <span className="font-bold text-[#0F2942]">SchemeScout</span>
          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "hi" : "en")}
            className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-medium"
          >
            {lang === "en" ? "हिंदी" : "EN"}
          </button>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
