import type { Locale } from "@/i18n/config";
import { ContentCard } from "@/components/content-card";
import { ScrollReveal } from "@/components/scroll-reveal";
import { localizedField } from "@/lib/content";
import { createClient } from "@/lib/supabase/server";
import { getTranslations, setRequestLocale } from "next-intl/server";

type ListPageProps = {
  params: Promise<{ locale: Locale }>;
  table: string;
  titleKey: string;
  basePath: string;
  fallback: Array<Record<string, unknown>>;
  field?: "title" | "name";
};

export async function renderListPage({
  params,
  table,
  titleKey,
  basePath,
  fallback,
  field = "title",
}: ListPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  let items = fallback;
  try {
    const supabase = await createClient();
    const { data } = await supabase.from(table).select("*").eq("is_published", true);
    if (data?.length) items = data;
  } catch {
    // placeholders
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
      <ScrollReveal variant="rise">
        <div className="mb-10 max-w-2xl">
          <h1 className="text-4xl font-semibold tracking-tight">{t(titleKey)}</h1>
        </div>
      </ScrollReveal>
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item, i) => (
          <ScrollReveal
            key={String(item.slug)}
            delay={(i % 6) * 70}
            variant={i % 3 === 0 ? "scale" : i % 3 === 1 ? "slide" : "rise"}
          >
            <ContentCard
              href={`${basePath}/${item.slug}`}
              title={localizedField(item as never, locale, field)}
              summary={localizedField(item as never, locale, field === "name" ? "bio" : "summary")}
              imageUrl={item.image_url as string | undefined}
              cta={t("common.learnMore")}
            />
          </ScrollReveal>
        ))}
      </div>
    </div>
  );
}
