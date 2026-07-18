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
import { createClient } from "@/lib/supabase/server";
import type { NavTourItem } from "@/components/package-dropdown";
import type { CatalogItem } from "@/lib/catalog-search";
import { OrganizationJsonLd } from "@/components/organization-json-ld";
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

  let navPackages: NavTourItem[] = [];
  let navUpcoming: NavTourItem[] = [];
  try {
    const supabase = await createClient();
    const [{ data: packageRows }, { data: upcomingRows }] = await Promise.all([
      supabase
        .from("packages")
        .select("slug, title_en, title_dari, title_pashto, summary_en, route_label")
        .eq("is_published", true)
        .order("duration_days", { ascending: true }),
      supabase
        .from("tour_departures")
        .select("slug, title_en, title_dari, title_pashto, summary_en")
        .eq("is_published", true)
        .order("start_date", { ascending: true }),
    ]);

    navPackages = (packageRows ?? []) as NavTourItem[];
    navUpcoming = (upcomingRows ?? []) as NavTourItem[];
  } catch {
    // fallback to empty nav lists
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
          <SiteHeader
            logoUrl={settings.logo_url}
            packages={navPackages}
            upcoming={navUpcoming}
          />
          <main className="flex-1 pb-20">{children}</main>
          <SiteFooterClient settings={settings} />
          <WhatsAppFloat whatsapp={settings.whatsapp ?? "+93700000000"} />
          <Analytics />
          <OrganizationJsonLd />
        </ThemeProvider>
      </NextIntlClientProvider>
    </div>
  );
}
