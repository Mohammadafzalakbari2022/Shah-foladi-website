import type { Metadata } from "next";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { CatalogBrowser } from "@/components/catalog-browser";
import { ScrollReveal } from "@/components/scroll-reveal";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { createClient } from "@/lib/supabase/server";
import { placeholderDestinations } from "@/lib/content";
import type { CatalogItem } from "@/lib/catalog-search";
import type { Locale } from "@/i18n/config";
import { staticPageMetadata } from "@/lib/seo";
import { MapPinPulse } from "@/components/animations/map-pin-pulse";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  return staticPageMetadata(params, "/destinations", "destinationsTitle", "destinationsDescription");
}

export default async function DestinationsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { locale } = await params;
  const { q = "" } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations();

  let items: CatalogItem[] = placeholderDestinations.map((d) => ({
    kind: "destination" as const,
    slug: d.slug,
    title_en: d.title_en,
    summary_en: d.summary_en,
    href: `/destinations/${d.slug}`,
    image_url: d.image_url,
  }));

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("destinations")
      .select("slug, title_en, title_dari, title_pashto, summary_en, summary_dari, summary_pashto, image_url")
      .eq("is_published", true)
      .order("title_en");
    if (data?.length) {
      items = data.map((row) => ({
        kind: "destination" as const,
        slug: row.slug,
        title_en: row.title_en,
        title_dari: row.title_dari,
        title_pashto: row.title_pashto,
        summary_en: row.summary_en,
        summary_dari: row.summary_dari,
        summary_pashto: row.summary_pashto,
        href: `/destinations/${row.slug}`,
        image_url: row.image_url,
      }));
    }
  } catch {
    // placeholders
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
      <Breadcrumbs items={[{ label: t("nav.home"), href: "/" }, { label: t("pages.destinations") }]} />
      <ScrollReveal variant="rise">
        <div className="mb-10 flex max-w-2xl items-start gap-3">
          <MapPinPulse className="mt-1 shrink-0" />
          <div>
            <h1 className="text-4xl font-semibold tracking-tight">{t("pages.destinations")}</h1>
            <p className="mt-3 text-muted-foreground">{t("search.destinationsHint")}</p>
          </div>
        </div>
      </ScrollReveal>
      <CatalogBrowser items={items} initialQuery={q} showDuration={false} showPrice={false} showProvince={false} />
    </div>
  );
}
