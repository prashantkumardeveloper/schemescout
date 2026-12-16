"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  FileCheck2,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { useApp } from "@/components/providers/LanguageProvider";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { useRouter } from "next/navigation";

export function LandingContent({
  publishedSchemeCount,
  verifiedCount,
}: {
  publishedSchemeCount: number;
  verifiedCount: number;
}) {
  const { lang, t } = useApp();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const target = searchQuery.trim()
      ? `/schemes?q=${encodeURIComponent(searchQuery.trim())}`
      : "/schemes";
    router.push(target);
  }

  const steps =
    lang === "hi"
      ? [
          { num: "01", title: "परिवार प्रोफ़ाइल बनाएं", desc: "राज्य, वार्षिक आय, ग्रामीण/शहरी श्रेणी और परिवार के सदस्यों का विवरण दर्ज करें।" },
          { num: "02", title: "दस्तावेज़ स्थिति जांचें", desc: "आधार, आय, जाति, निवास और बैंक पासबुक की उपलब्धता चिह्नित करें।" },
          { num: "03", title: "सटीक पात्रता देखें", desc: "हमारा नियम-आधारित इंजन स्पष्ट कारणों के साथ पात्र और संभावित योजनाएं दिखाता है।" },
          { num: "04", title: "आवेदन ट्रैक करें", desc: "संदर्भ संख्या, अगले कदम और समयसीमा की एक स्थान पर निगरानी करें।" },
        ]
      : [
          { num: "01", title: "Create Household Profile", desc: "Add state, district, annual income, rural/urban classification, and family members." },
          { num: "02", title: "Audit Document Inventory", desc: "Track Aadhaar, Ration Card, Income, Caste, Domicile, and DBT bank passbook readiness." },
          { num: "03", title: "Deterministic Eligibility", desc: "Our configurable rules engine evaluates every criterion and highlights missing documents." },
          { num: "04", title: "Track Every Application", desc: "Record portal reference numbers, statuses, upcoming deadlines, and next required actions." },
        ];

  const features = [
    {
      icon: CheckCircle2,
      title: lang === "hi" ? "नियम-आधारित पात्रता इंजन" : "Deterministic Rules Engine",
      desc:
        lang === "hi"
          ? "कोई अनुमान नहीं — हर पात्रता निर्णय आयु, आय, राज्य और दस्तावेजों के सत्यापित नियमों से होता है।"
          : "Zero LLM guesswork on eligibility. Every decision is backed by versioned, explainable rules.",
    },
    {
      icon: FileCheck2,
      title: lang === "hi" ? "दस्तावेज़ अंतर पहचान" : "Missing Document Checklist",
      desc:
        lang === "hi"
          ? "जानें कि कौन सा प्रमाण पत्रmissing है और उसे e-District या CSC से कैसे प्राप्त करें।"
          : "Identify missing certificates immediately and get clear instructions on where to obtain them.",
    },
    {
      icon: Bot,
      title: lang === "hi" ? "SchemeScout एआई सहायक" : "Bilingual AI Assistant",
      desc:
        lang === "hi"
          ? "योजनाओं के दिशानिर्देश और पात्रता परिणाम सरल हिंदी और अंग्रेज़ी में समझें।"
          : "Plain-language scheme summaries and eligibility explanations in both Hindi and English.",
    },
    {
      icon: Users,
      title: lang === "hi" ? "CSC ऑपरेटर कार्यक्षेत्र" : "CSC & NGO Operator Portal",
      desc:
        lang === "hi"
          ? "अधिकृत कई परिवारों का प्रबंधन, दस्तावेज़ जांच और फॉलो-अप ऑडिट लॉग के साथ।"
          : "Manage multiple assigned households, track pending follow-ups, and maintain audit trails.",
    },
    {
      icon: ClipboardCheck,
      title: lang === "hi" ? "आवेदन जीवनचक्र ट्रैकर" : "Application Lifecycle Tracker",
      desc:
        lang === "hi"
          ? "दस्तावेज़ लंबित से लेकर स्वीकृत होने तक आवेदन की स्थिति और संदर्भ संख्या सहेजें।"
          : "Track status from Documents Pending to Approved with dates, notes, and next actions.",
    },
    {
      icon: Lock,
      title: lang === "hi" ? "सुरक्षित निजी भंडारण" : "Private Document Vault",
      desc:
        lang === "hi"
          ? "अपलोड किए गए पहचान दस्तावेज़ कभी सार्वजनिक नहीं होते; केवल अधिकृत उपयोगकर्ता ही देख सकते हैं।"
          : "Uploaded identity files are never publicly exposed and require authenticated RBAC checks.",
    },
  ];

  const faqs = [
    {
      q: "Is SchemeScout an official government website?",
      a: "No. SchemeScout is an independent informational platform designed to help citizens, CSC operators, and NGOs discover schemes, check eligibility rules, and track application preparation. Official links are provided for every verified scheme.",
    },
    {
      q: "Does AI decide whether my family is eligible for a scheme?",
      a: "Never. Eligibility decisions are computed strictly by our deterministic TypeScript rules engine. AI is used only to explain scheme guidelines in simple Hindi/English or help admins draft rules that require human review before publication.",
    },
    {
      q: "Are my uploaded identity documents publicly accessible?",
      a: "No. Uploaded files are stored outside the public web root and can only be downloaded through an authenticated, role-authorized API endpoint.",
    },
    {
      q: "Can SchemeScout automatically fetch live government portal application status?",
      a: "No. Without an authorized government API integration, SchemeScout does not pretend to fetch live status. You can record your official portal reference number, dates, and manual status updates cleanly.",
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Badge variant="success" className="mb-4 px-3 py-1 text-xs">
                <Sparkles className="h-3.5 w-3.5" />
                {t.hero.badge}
              </Badge>
              <h1 className="text-3xl font-extrabold tracking-tight text-[#0F2942] sm:text-5xl sm:leading-[1.12]">
                {t.hero.title}
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                {t.hero.subtitle}
              </p>

              <form onSubmit={handleSearchSubmit} className="mt-8 flex max-w-xl flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      lang === "hi"
                        ? "योजना खोजें (जैसे PM-KISAN, छात्रवृत्ति, पेंशन)..."
                        : "Search schemes (e.g. PM-KISAN, Scholarship, Pension)..."
                    }
                    className="h-11 w-full rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#059669] focus:bg-white focus:outline-none"
                  />
                </div>
                <Button type="submit" variant="secondary" size="lg" className="shrink-0">
                  {t.hero.ctaPrimary}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </form>

              <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0F2942] hover:text-[#059669]"
                >
                  {t.hero.ctaSecondary} →
                </Link>
                <span className="text-slate-300">|</span>
                <span>{verifiedCount} Verified Official Sources</span>
                <span className="text-slate-300">|</span>
                <span>English &amp; हिंदी Support</span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <Card className="border-slate-200 bg-slate-50/70 p-6 shadow-md">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#059669]">
                      Sample Eligibility Output
                    </p>
                    <h3 className="mt-0.5 text-base font-bold text-[#0F2942]">
                      Kumar Family – Nalanda (Bihar)
                    </h3>
                  </div>
                  <Badge variant="navy">5 Members</Badge>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="rounded-xl border border-emerald-200 bg-white p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-900">PM-KISAN</span>
                      <Badge variant="success">Eligible</Badge>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Matched member: Ramesh Kumar (Farmer, Age 44). All required documents ready.
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-200 bg-white p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-900">NMMSS Scholarship</span>
                      <Badge variant="warning">Missing Docs</Badge>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Household income is within limit (₹1,35,000), however Income Certificate is missing.
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-900">PM SVANidhi (Urban)</span>
                      <Badge variant="neutral">Not Eligible</Badge>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Restricted to Urban households (recorded classification: Rural).
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics & Impact (Clearly Labelled Demo Metrics) */}
      <section className="border-b border-slate-200 bg-[#0F2942] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-emerald-300">
              Platform Coverage &amp; Illustrative Impact Metrics
            </h2>
            <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-200">
              Clearly Labelled Demo Metrics + Live Catalog
            </span>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-3xl font-bold text-white">{publishedSchemeCount}</p>
              <p className="mt-1 text-sm text-slate-300">Active Published Schemes in Catalog</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-3xl font-bold text-emerald-300">10 Categories</p>
              <p className="mt-1 text-sm text-slate-300">Document Readiness &amp; Gap Checks</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-3xl font-bold text-white">100% Deterministic</p>
              <p className="mt-1 text-sm text-slate-300">Rule-Based Eligibility Transparency</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-3xl font-bold text-emerald-300">2,400+ (Demo)</p>
              <p className="mt-1 text-sm text-slate-300">Simulated Household Eligibility Checks</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <Badge variant="navy">Workflow</Badge>
          <h2 className="mt-3 text-2xl font-bold text-[#0F2942] sm:text-3xl">
            {lang === "hi" ? "SchemeScout कैसे काम करता है" : "How SchemeScout Works"}
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
            Built for both individual households and CSC / NGO field workers assisting multiple families.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <Card key={step.num} className="p-6 transition-shadow hover:shadow-md">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-sm font-bold text-[#059669]">
                {step.num}
              </span>
              <h3 className="mt-4 text-base font-bold text-[#0F2942]">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Key Features */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <Badge variant="success">Core Capabilities</Badge>
            <h2 className="mt-3 text-2xl font-bold text-[#0F2942] sm:text-3xl">
              Industry-Grade Architecture for Household Benefits
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <Card key={feat.title} className="p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F2942]/10 text-[#0F2942]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">{feat.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{feat.desc}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Trust & Transparency */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Card className="border-emerald-200/80 bg-emerald-50/40 p-8 sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#059669]">
                <ShieldCheck className="h-5 w-5" />
                Trust, Verification &amp; Transparency
              </div>
              <h2 className="mt-2 text-2xl font-bold text-[#0F2942]">
                Verified Official Sources vs. Clearly Labelled Demo Records
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">
                Every scheme record explicitly displays its verification status, last verified date,
                version number, and official source URL. AI-generated scheme drafts always enter a{" "}
                <strong>Pending Review</strong> queue and require human admin approval before going live.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Link href="/schemes">
                <Button variant="primary" size="lg" className="w-full">
                  Explore Scheme Directory
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="outline" size="lg" className="w-full">
                  Create Free Household Account
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      </section>

      {/* FAQ Section */}
      <section className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold text-[#0F2942] sm:text-3xl">
            Frequently Asked Questions
          </h2>
          <div className="mt-8 space-y-3">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <Card key={item.q} className="overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between px-6 py-4 text-left"
                  >
                    <span className="text-sm font-semibold text-slate-900">{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-slate-500 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-100 px-6 py-4 text-sm leading-relaxed text-slate-600">
                      {item.a}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
