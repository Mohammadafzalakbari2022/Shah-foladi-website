import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooterClient } from "@/components/site-footer-client";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { ThemeProvider } from "@/components/theme-provider";
import { LocaleDirection } from "@/components/locale-direction";
import { ServiceWorkerUpdater } from "@/components/service-worker-updater";
import { AppBackGuard } from "@/components/app-back-guard";
import { isRtl, locales, type Locale } from "@/i18n/config";
import { getSiteSettings, siteSettingsCssVars } from "@/lib/site-settings";
import { createClient } from "@/lib/supabase/server";
import type { NavTourItem } from "@/components/package-dropdown";
import type { CatalogItem } from "@/lib/catalog-search";
import { OrganizationJsonLd } from "@/components/organization-json-ld";
import { WebsiteJsonLd } from "@/components/website-json-ld";
import { GlassLookRoot } from "@/components/glass-look-root";
import { Analytics } from "@vercel/analytics/react";
import { buildMetadata, htmlLang } from "@/lib/seo";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = (locales.includes(raw as Locale) ? raw : "en") as Locale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "seo" });

  return {
    ...buildMetadata({
      locale,
      path: "",
      title: t("homeTitle"),
      description: t("homeDescription"),
    }),
    appleWebApp: {
      capable: true,
      statusBarStyle: "default",
      title: "Shah Foladi",
    },
  };
}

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
  let navDestinations: NavTourItem[] = [];
  let headerCatalog: CatalogItem[] = [];
  try {
    const supabase = await createClient();
    const [{ data: packageRows }, { data: upcomingRows }, { data: destinationRows }] =
      await Promise.all([
        supabase
          .from("packages")
          .select(
            "slug, title_en, title_dari, title_pashto, summary_en, summary_dari, summary_pashto, route_label, duration_days, price_from, province_slug",
          )
          .eq("is_published", true)
          .order("duration_days", { ascending: true }),
        supabase
          .from("tour_departures")
          .select(
            "slug, title_en, title_dari, title_pashto, summary_en, summary_dari, summary_pashto, days, badge",
          )
          .eq("is_published", true)
          .order("start_date", { ascending: true }),
        supabase
          .from("destinations")
          .select("slug, title_en, title_dari, title_pashto, summary_en")
          .eq("is_published", true)
          .order("title_en"),
      ]);

    navPackages = (packageRows ?? []).map((row) => ({
      slug: row.slug,
      title_en: row.title_en,
      title_dari: row.title_dari,
      title_pashto: row.title_pashto,
      summary_en: row.summary_en,
      route_label: row.route_label,
    }));
    navUpcoming = (upcomingRows ?? []).map((row) => ({
      slug: row.slug,
      title_en: row.title_en,
      title_dari: row.title_dari,
      title_pashto: row.title_pashto,
      summary_en: row.summary_en,
    }));
    navDestinations = (destinationRows ?? []).map((row) => ({
      slug: row.slug,
      title_en: row.title_en,
      title_dari: row.title_dari,
      title_pashto: row.title_pashto,
      summary_en: row.summary_en,
    }));

    headerCatalog = [
      ...(packageRows ?? []).map(
        (row): CatalogItem => ({
          kind: "package",
          slug: row.slug,
          title_en: row.title_en,
          title_dari: row.title_dari,
          title_pashto: row.title_pashto,
          summary_en: row.summary_en,
          summary_dari: row.summary_dari,
          summary_pashto: row.summary_pashto,
          href: `/packages/${row.slug}`,
          price_from: row.price_from,
          duration_days: row.duration_days,
          province_slug: row.province_slug,
          route_label: row.route_label,
        }),
      ),
      ...(upcomingRows ?? []).map(
        (row): CatalogItem => ({
          kind: "upcoming",
          slug: row.slug,
          title_en: row.title_en,
          title_dari: row.title_dari,
          title_pashto: row.title_pashto,
          summary_en: row.summary_en,
          summary_dari: row.summary_dari,
          summary_pashto: row.summary_pashto,
          href: "/upcoming-tours",
          duration_days: row.days,
          route_label: row.badge,
        }),
      ),
      ...(destinationRows ?? []).map(
        (row): CatalogItem => ({
          kind: "destination",
          slug: row.slug,
          title_en: row.title_en,
          title_dari: row.title_dari,
          title_pashto: row.title_pashto,
          summary_en: row.summary_en,
          href: `/destinations/${row.slug}`,
        }),
      ),
    ];
  } catch {
    // fallback to empty nav lists
  }

  const rtl = isRtl(locale as Locale);
  // Apply brand colors on :root so Tailwind `bg-primary` / `text-primary` resolve site-wide
  const rootColorCss = Object.entries(cssVars)
    .map(([key, value]) => `${key}:${value}`)
    .join(";");

  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      lang={htmlLang(locale as Locale)}
      style={cssVars}
      className={cn("flex min-h-screen flex-col", settings.glass_look_enabled && "glass-look")}
      data-glass={settings.glass_look_enabled ? "on" : "off"}
    >
      <style dangerouslySetInnerHTML={{ __html: `:root{${rootColorCss}}` }} />
      {settings.glass_look_enabled ? (
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.add("glass-look");document.documentElement.dataset.glass="on";`,
          }}
        />
      ) : null}
      <NextIntlClientProvider messages={messages}>
        <LocaleDirection />
        <ServiceWorkerUpdater />
        <ThemeProvider>
          <GlassLookRoot enabled={Boolean(settings.glass_look_enabled)}>
            <AppBackGuard />
            <SiteHeader
              logoUrl={settings.logo_url}
              packages={navPackages}
              upcoming={navUpcoming}
              destinations={navDestinations}
              catalog={headerCatalog}
            />
            <main className="flex-1 pb-20">{children}</main>
            <SiteFooterClient settings={settings} />
            <WhatsAppFloat whatsapp={settings.whatsapp ?? "+93700000000"} />
            <Analytics />
            <WebsiteJsonLd />
            <OrganizationJsonLd />
          </GlassLookRoot>
        </ThemeProvider>
      </NextIntlClientProvider>
    </div>
  );
}
