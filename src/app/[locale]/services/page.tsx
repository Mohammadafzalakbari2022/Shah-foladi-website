import { setRequestLocale, getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import { localizedField } from "@/lib/content";
import { ScrollReveal } from "@/components/scroll-reveal";
import type { Locale } from "@/i18n/config";

export default async function ServicesPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  let items: Array<Record<string, unknown>> = [];
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("services").select("*").eq("is_published", true).order("sort_order");
    items = data ?? [];
  } catch {
    items = [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
      <ScrollReveal>
        <h1 className="text-4xl font-semibold tracking-tight">{t("pages.services")}</h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">{t("pages.servicesDesc")}</p>
      </ScrollReveal>
      <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item, i) => (
          <ScrollReveal key={String(item.slug)} delay={i * 60}>
            <article className="rounded-3xl border border-border bg-card p-6">
              <h2 className="text-xl font-semibold">{localizedField(item as never, locale, "title")}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {localizedField(item as never, locale, "description") ||
                  localizedField(item as never, locale, "summary")}
              </p>
            </article>
          </ScrollReveal>
        ))}
      </div>
    </div>
  );
}
