import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooterClient } from "@/components/site-footer-client";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { ThemeProvider } from "@/components/theme-provider";
import { LocaleDirection } from "@/components/locale-direction";
import { ServiceWorkerUpdater } from "@/components/service-worker-updater";
import { isRtl, locales, type Locale } from "@/i18n/config";
import { getSiteSettings, siteSettingsCssVars } from "@/lib/site-settings";
import { placeholderPackages } from "@/lib/content";
import { createClient } from "@/lib/supabase/server";
import type { PackagePreview } from "@/components/package-dropdown";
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

  let packages: PackagePreview[] = placeholderPackages as PackagePreview[];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("packages")
      .select("slug, title_en, title_dari, title_pashto, summary_en, summary_dari, summary_pashto, price_from, duration_days, image_url")
      .eq("is_published", true);
    if (data?.length) packages = data;
  } catch {
    // fallback to placeholders
  }

  const rtl = isRtl(locale as Locale);

  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      lang={locale}
      style={cssVars}
      className="flex min-h-screen flex-col"
    >
      <NextIntlClientProvider messages={messages}>
        <LocaleDirection />
        <ServiceWorkerUpdater />
        <ThemeProvider>
          <SiteHeader logoUrl={settings.logo_url} settings={settings} packages={packages} />
          <main className="flex-1 pb-20">{children}</main>
          <SiteFooterClient settings={settings} />
          <WhatsAppFloat whatsapp={settings.whatsapp ?? "+93700000000"} />
          <Analytics />
        </ThemeProvider>
      </NextIntlClientProvider>
    </div>
  );
}
