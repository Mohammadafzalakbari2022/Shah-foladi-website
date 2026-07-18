import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { MapEmbed } from "@/components/map-embed";
import { localizedField, placeholderDestinations } from "@/lib/content";
import { createClient } from "@/lib/supabase/server";
import type { Locale } from "@/i18n/config";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  let item = placeholderDestinations.find((d) => d.slug === slug) as Record<string, unknown> | undefined;
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("destinations").select("*").eq("slug", slug).maybeSingle();
    if (data) item = data;
  } catch {
    // fallback
  }
  const title = item ? localizedField(item as never, locale, "title") : "Destination";
  const description = item
    ? localizedField(item as never, locale, "summary") || localizedField(item as never, locale, "description") || title
    : "Afghanistan destination with Shah Foladi Travel.";
  return buildMetadata({
    locale,
    path: `/destinations/${slug}`,
    title,
    description: String(description).slice(0, 160),
    image: typeof item?.image_url === "string" ? item.image_url : null,
  });
}

export default async function DestinationDetailPage({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  let item = placeholderDestinations.find((d) => d.slug === slug) as Record<string, unknown> | undefined;
  let attractions: Array<Record<string, unknown>> = [];

  try {
    const supabase = await createClient();
    const { data } = await supabase.from("destinations").select("*").eq("slug", slug).maybeSingle();
    if (data) item = data;
    if (data?.id) {
      const { data: rows } = await supabase
        .from("destination_attractions")
        .select("*")
        .eq("destination_id", data.id)
        .order("sort_order");
      attractions = rows ?? [];
    }
  } catch {
    // fallback
  }

  if (!item) notFound();

  const lat = item.latitude != null ? Number(item.latitude) : null;
  const lng = item.longitude != null ? Number(item.longitude) : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 md:px-6">
      {typeof item.image_url === "string" && item.image_url && (
        <div className="media-zoom group relative mb-8 aspect-[16/7] rounded-[2rem]">
          <Image
            src={item.image_url}
            alt={localizedField(item as never, locale, "title")}
            fill
            className="object-cover"
            priority
          />
        </div>
      )}
      <h1 className="text-4xl font-semibold tracking-tight">{localizedField(item as never, locale, "title")}</h1>
      <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
        {localizedField(item as never, locale, "description") || localizedField(item as never, locale, "summary")}
      </p>

      {attractions.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-semibold tracking-tight">{t("pages.highlights")}</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {attractions.map((a) => (
              <article key={String(a.id)} className="rounded-2xl border border-border bg-card p-5">
                <h3 className="font-semibold">{localizedField(a as never, locale, "title")}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{localizedField(a as never, locale, "summary")}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {lat && lng && (
        <div className="mt-10">
          <h2 className="mb-4 text-lg font-semibold">{t("common.location")}</h2>
          <MapEmbed latitude={lat} longitude={lng} title={localizedField(item as never, locale, "title")} />
        </div>
      )}
      <Link href="/book" className="mt-10 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground">
        {t("nav.book")}
      </Link>
    </div>
  );
}
