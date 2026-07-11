import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { localizedField, placeholderItineraries } from "@/lib/content";
import { createClient } from "@/lib/supabase/server";
import type { Locale } from "@/i18n/config";

type DayItem = { day: number; title: string };

export default async function ItineraryDetailPage({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  let item = placeholderItineraries.find((i) => i.slug === slug);
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("itineraries").select("*").eq("slug", slug).maybeSingle();
    if (data) item = data;
  } catch {
    // fallback
  }

  if (!item) notFound();

  const days = (Array.isArray(item.days) ? item.days : []) as DayItem[];

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 md:px-6">
      <h1 className="text-4xl font-semibold tracking-tight">{localizedField(item, locale, "title")}</h1>
      <p className="mt-4 text-lg text-muted-foreground">{localizedField(item, locale, "summary")}</p>

      <ol className="mt-10 space-y-4">
        {days.map((d) => (
          <li key={d.day} className="flex gap-4 rounded-2xl border border-border bg-card p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
              {d.day}
            </span>
            <p className="pt-2 text-foreground">{d.title}</p>
          </li>
        ))}
      </ol>

      <Link href="/book" className="mt-10 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground">
        {t("nav.book")}
      </Link>
    </div>
  );
}
