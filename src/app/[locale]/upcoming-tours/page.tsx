import type { Metadata } from "next";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import { ScrollReveal } from "@/components/scroll-reveal";
import { UpcomingToursBrowser } from "@/components/upcoming-tours-browser";
import type { CatalogItem } from "@/lib/catalog-search";
import type { Locale } from "@/i18n/config";
import { staticPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  return staticPageMetadata(params, "/upcoming-tours", "upcomingTitle", "upcomingDescription");
}

export default async function UpcomingToursPage({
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
      .from("tour_departures")
      .select(
        "slug, title_en, title_dari, title_pashto, summary_en, summary_dari, summary_pashto, days, badge, start_date, end_date, image_url",
      )
      .eq("is_published", true)
      .order("start_date", { ascending: true });
    items = (data ?? []).map((row) => ({
      kind: "upcoming" as const,
      slug: row.slug,
      title_en: row.title_en,
      title_dari: row.title_dari,
      title_pashto: row.title_pashto,
      summary_en: row.summary_en,
      summary_dari: row.summary_dari,
      summary_pashto: row.summary_pashto,
      href: "/upcoming-tours",
      image_url: row.image_url,
      duration_days: row.days,
      route_label: row.badge,
    }));
  } catch {
    items = [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
      <ScrollReveal>
        <h1 className="text-4xl font-semibold tracking-tight">{t("pages.upcomingTours")}</h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">{t("pages.upcomingToursDesc")}</p>
      </ScrollReveal>
      <UpcomingToursBrowser items={items} initialQuery={q} />
    </div>
  );
}
