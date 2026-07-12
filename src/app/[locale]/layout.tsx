import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooterClient } from "@/components/site-footer-client";
import { ThemeProvider } from "@/components/theme-provider";
import { isRtl, locales, type Locale } from "@/i18n/config";
import { getSiteSettings, siteSettingsCssVars } from "@/lib/site-settings";
import { Analytics } from "@vercel/analytics/react";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  title: {
    default: "Shah Foladi | Travel Agency & Tour Guide",
    template: "%s | Shah Foladi",
  },
  description:
    "Shah Foladi is a professional travel agency and tour guide service offering curated packages, destinations, and booking support across Afghanistan.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Shah Foladi",
  },
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!locales.includes(locale as Locale)) notFound();

  setRequestLocale(locale);
  const messages = await getMessages();
  const settings = await getSiteSettings();
  const cssVars = siteSettingsCssVars(settings);

  return (
    <div style={cssVars} className="flex min-h-screen flex-col">
      <NextIntlClientProvider messages={messages}>
        <ThemeProvider>
          <SiteHeader logoUrl={settings.logo_url} settings={settings} />
          <main className="flex-1">{children}</main>
          <SiteFooterClient settings={settings} />
          <Analytics />
        </ThemeProvider>
      </NextIntlClientProvider>
    </div>
  );
}
