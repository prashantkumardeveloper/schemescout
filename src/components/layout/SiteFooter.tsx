"use client";

import Link from "next/link";
import { Mail, Phone, ShieldAlert, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useApp } from "@/components/providers/LanguageProvider";

export function SiteFooter() {
  const { lang } = useApp();

  return (
    <footer className="border-t border-slate-200 bg-[#0F2942] text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-100">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <p>{lang === "hi" ? siteConfig.disclaimerHi : siteConfig.disclaimer}</p>
          </div>
        </div>

        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold text-white">{siteConfig.name}</span>
            </div>
            <p className="mt-2 max-w-md text-sm text-slate-300">
              {lang === "hi" ? siteConfig.taglineHi : siteConfig.tagline}
            </p>
            <p className="mt-3 text-xs text-slate-400">
              Deterministic rules engine + bilingual plain-language scheme guidance for families,
              CSC operators, and community organizations.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Platform
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/schemes" className="text-slate-300 hover:text-white">
                  Browse Schemes
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="text-slate-300 hover:text-white">
                  Citizen Dashboard
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-slate-300 hover:text-white">
                  About SchemeScout
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-slate-300 hover:text-white">
                  Contact &amp; Support
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Developer &amp; Support
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li className="font-medium text-white">{siteConfig.developer.attribution}</li>
              <li>
                <a
                  href={siteConfig.developer.emailHref}
                  className="inline-flex items-center gap-1.5 text-slate-300 hover:text-emerald-300"
                >
                  <Mail className="h-3.5 w-3.5" />
                  {siteConfig.developer.email}
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.developer.mobileHref}
                  className="inline-flex items-center gap-1.5 text-slate-300 hover:text-emerald-300"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {siteConfig.developer.mobile}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-slate-700/60 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} {siteConfig.name}. Independent informational platform.</p>
          <p>{siteConfig.developer.attribution}</p>
        </div>
      </div>
    </footer>
  );
}
