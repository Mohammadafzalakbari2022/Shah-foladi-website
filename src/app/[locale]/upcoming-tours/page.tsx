import { setRequestLocale, getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import { localizedField } from "@/lib/content";
import { ScrollReveal } from "@/components/scroll-reveal";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";

export default async function UpcomingToursPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  let tours: Array<Record<string, unknown>> = [];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("tour_departures")
      .select("*")
      .eq("is_published", true)
      .order("start_date", { ascending: true });
    tours = data ?? [];
  } catch {
    tours = [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
      <ScrollReveal>
        <h1 className="text-4xl font-semibold tracking-tight">{t("pages.upcomingTours")}</h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">{t("pages.upcomingToursDesc")}</p>
      </ScrollReveal>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {tours.map((tour, i) => (
          <ScrollReveal key={String(tour.slug)} delay={i * 60}>
            <article className="rounded-3xl border border-border bg-card p-6">
              <div className="flex flex-wrap items-center gap-2">
                {tour.badge ? (
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                    {String(tour.badge)}
                  </span>
                ) : null}
                {tour.start_date && tour.end_date ? (
                  <span className="text-xs text-muted-foreground">
                    {String(tour.start_date)} → {String(tour.end_date)}
                  </span>
                ) : null}
              </div>
              <h2 className="mt-3 text-xl font-semibold">{localizedField(tour as never, locale, "title")}</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {tour.nights != null && tour.days != null
                  ? `${tour.nights} ${t("common.nights")} · ${tour.days} ${t("common.days")}`
                  : null}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {localizedField(tour as never, locale, "summary")}
              </p>
              <Link href="/book" className="mt-5 inline-flex text-sm font-medium text-primary hover:underline">
                {t("common.bookNow")}
              </Link>
            </article>
          </ScrollReveal>
        ))}
      </div>
    </div>
  );
}
