import { Clock, HelpCircle, Mail, Phone, ShieldCheck, User } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Badge, Card } from "@/components/ui/primitives";
import { siteConfig } from "@/config/site";

export const dynamic = "force-dynamic";

export default async function ContactSupportPage() {
  const user = await getSessionUser();

  const supportFaqs = [
    {
      q: "How do I report an outdated scheme rule or broken official link?",
      a: `Email ${siteConfig.developer.email} with the scheme name and official government circular URL so an admin can verify and publish a new rule version.`,
    },
    {
      q: "How can CSC centers or NGOs request Operator access?",
      a: "Contact the platform administrator via email or phone below with your organization details to have an Operator role provisioned and households assigned.",
    },
    {
      q: "What should I do if an uploaded document shows as Missing?",
      a: "Open Dashboard → Documents, review the 'Where to Obtain' guidance for that certificate, and upload your PDF or image copy once issued.",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader user={user} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <Badge variant="success">Support &amp; Developer Desk</Badge>
        <h1 className="mt-3 text-3xl font-bold text-[#0F2942] sm:text-4xl">
          Contact &amp; Support
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Need help with household setup, CSC operator onboarding, or scheme verification feedback?
          Reach out directly using the verified developer and support channels below.
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <Card className="p-6 md:col-span-2">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0F2942] text-emerald-300">
                <User className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#059669]">
                  Platform Architect &amp; Developer
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#0F2942]">
                  {siteConfig.developer.name}
                </h2>
                <p className="mt-1 text-sm text-slate-600">{siteConfig.developer.role}</p>
                <p className="mt-3 text-sm font-semibold text-emerald-700">
                  {siteConfig.developer.attribution}
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <a
                href={siteConfig.developer.emailHref}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 transition-colors hover:border-[#059669] hover:bg-emerald-50/40"
              >
                <Mail className="h-5 w-5 shrink-0 text-[#059669]" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">Email Support</p>
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {siteConfig.developer.email}
                  </p>
                </div>
              </a>

              <a
                href={siteConfig.developer.mobileHref}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 transition-colors hover:border-[#059669] hover:bg-emerald-50/40"
              >
                <Phone className="h-5 w-5 shrink-0 text-[#059669]" />
                <div>
                  <p className="text-xs font-medium text-slate-500">Mobile / Direct Line</p>
                  <p className="text-sm font-semibold text-slate-900">
                    {siteConfig.developer.mobile}
                  </p>
                </div>
              </a>
            </div>
          </Card>

          <Card className="flex flex-col justify-between bg-[#0F2942] p-6 text-white">
            <div>
              <Clock className="h-6 w-6 text-emerald-300" />
              <h3 className="mt-3 text-base font-bold">Support Availability</h3>
              <p className="mt-2 text-sm text-slate-300">{siteConfig.support.hours}</p>
              <p className="mt-2 text-xs text-emerald-300">
                Typical response: {siteConfig.support.responseWindow}
              </p>
            </div>
            <div className="mt-6 rounded-xl border border-white/15 bg-white/10 p-3 text-xs text-slate-200">
              <ShieldCheck className="mb-1 h-4 w-4 text-emerald-300" />
              {siteConfig.disclaimer}
            </div>
          </Card>
        </div>

        {/* Project Overview */}
        <Card className="mt-8 p-6">
          <h2 className="text-lg font-bold text-[#0F2942]">Project Overview</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            <strong>{siteConfig.name}</strong> ({siteConfig.tagline}) helps households and community
            assistants map family profiles against structured central and state welfare scheme rules,
            pinpoint missing certificates, get bilingual Hindi/English plain-language explanations,
            and maintain a clear record of submitted applications.
          </p>
        </Card>

        {/* Support FAQ */}
        <div className="mt-8">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#0F2942]">
            <HelpCircle className="h-5 w-5 text-[#059669]" />
            Support FAQ
          </h2>
          <div className="mt-4 space-y-3">
            {supportFaqs.map((faq) => (
              <Card key={faq.q} className="p-5">
                <h3 className="text-sm font-semibold text-slate-900">{faq.q}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{faq.a}</p>
              </Card>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
