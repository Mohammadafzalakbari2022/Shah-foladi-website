import type { Metadata } from "next";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { CatalogBrowser } from "@/components/catalog-browser";
import { ScrollReveal } from "@/components/scroll-reveal";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { createClient } from "@/lib/supabase/server";
import { placeholderPackages } from "@/lib/content";
import { mergePlaceholdersWithCatalogPrices } from "@/lib/catalog-price-display";
import type { CatalogItem } from "@/lib/catalog-search";
import type { Locale } from "@/i18n/config";
import { staticPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  return staticPageMetadata(params, "/packages", "packagesTitle", "packagesDescription");
}

export default async function PackagesPage({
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

  let items: CatalogItem[] = [];

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("packages")
      .select(
        "slug, title_en, title_dari, title_pashto, summary_en, summary_dari, summary_pashto, image_url, price_from, price_currency, duration_days, province_slug, route_label",
      )
      .eq("is_published", true)
      .order("duration_days", { ascending: true });

    if (data?.length) {
      items = data.map((row) => ({
        kind: "package" as const,
        slug: row.slug,
        title_en: row.title_en,
        title_dari: row.title_dari,
        title_pashto: row.title_pashto,
        summary_en: row.summary_en,
        summary_dari: row.summary_dari,
        summary_pashto: row.summary_pashto,
        href: `/packages/${row.slug}`,
        image_url: row.image_url,
        price_from: row.price_from,
        price_currency: row.price_currency ?? "USD",
        duration_days: row.duration_days,
        province_slug: row.province_slug,
        route_label: row.route_label,
      }));
    } else {
      const { data: placeholderCatalog } = await supabase
        .from("packages")
        .select("slug, price_from, price_currency")
        .in("slug", placeholderPackages.map((item) => item.slug))
        .eq("is_published", true);

      items = mergePlaceholdersWithCatalogPrices(placeholderPackages, placeholderCatalog ?? []).map((row) => ({
        kind: "package" as const,
        slug: row.slug,
        title_en: row.title_en,
        summary_en: row.summary_en,
        href: `/packages/${row.slug}`,
        image_url: row.image_url,
        price_from: row.price_from,
        price_currency: row.price_currency,
        duration_days: row.duration_days,
      }));
    }
  } catch {
    items = mergePlaceholdersWithCatalogPrices(placeholderPackages, []).map((row) => ({
      kind: "package" as const,
      slug: row.slug,
      title_en: row.title_en,
      summary_en: row.summary_en,
      href: `/packages/${row.slug}`,
      image_url: row.image_url,
      price_from: row.price_from,
      price_currency: row.price_currency,
      duration_days: row.duration_days,
    }));
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
      <Breadcrumbs items={[{ label: t("nav.home"), href: "/" }, { label: t("pages.packages") }]} />
      <ScrollReveal variant="rise">
        <div className="mb-10 max-w-2xl">
          <h1 className="text-4xl font-semibold tracking-tight">{t("pages.packages")}</h1>
          <p className="mt-3 text-muted-foreground">{t("search.packagesHint")}</p>
        </div>
      </ScrollReveal>
      <CatalogBrowser items={items} initialQuery={q} />
    </div>
  );
}
