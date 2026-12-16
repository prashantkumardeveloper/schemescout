import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { AppProvider } from "@/components/providers/LanguageProvider";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `${siteConfig.name} — ${siteConfig.tagline}`,
  description: siteConfig.description,
  manifest: "/manifest.json",
  icons: {
    icon: "/images/logo.svg",
    apple: "/images/logo.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#0F2942",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const langCookie = cookieStore.get("schemescout_lang")?.value;
  const initialLang = langCookie === "hi" ? "hi" : "en";

  return (
    <html lang={initialLang}>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <AppProvider initialLang={initialLang}>{children}</AppProvider>
      </body>
    </html>
  );
}
