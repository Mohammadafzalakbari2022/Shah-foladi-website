import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { MapEmbed } from "@/components/map-embed";
import { ScrollReveal } from "@/components/scroll-reveal";
import { localizedField, placeholderDestinations } from "@/lib/content";
import { lookupProvince } from "@/lib/journey/province-geo";
import { createClient } from "@/lib/supabase/server";
import type { Locale } from "@/i18n/config";

export default async function ProvincePage({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("province");
  const tCommon = await getTranslations("common");
  const tNav = await getTranslations("nav");

  const geo = lookupProvince(slug) ?? lookupProvince(slug.replace(/-/g, " "));
  if (!geo) notFound();

  let destination = placeholderDestinations.find((d) => d.slug === geo.slug);
  let journeyStop: Record<string, string | null> | null = null;

  try {
    const supabase = await createClient();
    const { data: dest } = await supabase.from("destinations").select("*").eq("slug", geo.slug).maybeSingle();
    if (dest) destination = dest;

    const { data: route } = await supabase
      .from("journey_routes")
      .select("id")
      .eq("is_active", true)
      .eq("is_published", true)
      .maybeSingle();

    if (route) {
      const { data: stop } = await supabase
        .from("journey_stops")
        .select("*")
        .eq("route_id", route.id)
        .ilike("province_name", geo.name)
        .maybeSingle();
      if (stop) journeyStop = stop;
    }
  } catch {
    // fallback
  }

  const title =
    (journeyStop ? localizedField(journeyStop, locale, "title") : null) ||
    (destination ? localizedField(destination, locale, "title") : geo.name);
  const description =
    (journeyStop ? localizedField(journeyStop, locale, "description") : null) ||
    (destination ? localizedField(destination, locale, "description") || localizedField(destination, locale, "summary") : null);
  const imageUrl = (journeyStop?.image_url as string | null) ?? destination?.image_url;

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 md:px-6">
      <ScrollReveal>
        {imageUrl && (
          <div className="relative mb-8 aspect-[16/7] overflow-hidden rounded-[2rem]">
            <Image src={imageUrl} alt={title} fill className="object-cover" priority />
          </div>
        )}
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">{t("label")}</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {geo.name} · {tCommon("afghanistan")}
        </p>

        {description && <p className="mt-6 text-lg leading-relaxed text-muted-foreground">{description}</p>}
      </ScrollReveal>

      <ScrollReveal delay={120}>
        <div className="mt-8 rounded-2xl border border-border bg-muted/30 p-5 text-sm text-muted-foreground">
          <p className="font-medium text-foreground">{t("toursTitle")}</p>
          <p className="mt-2">{t("toursBody", { province: geo.name })}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/packages" className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground">
              {t("viewPackages")}
            </Link>
            <Link href="/book" className="rounded-full border border-border px-5 py-2 text-sm font-medium">
              {tNav("book")}
            </Link>
          </div>
        </div>
      </ScrollReveal>

      <ScrollReveal delay={180}>
        <div className="mt-10">
          <h2 className="mb-4 text-lg font-semibold">{tCommon("location")}</h2>
          <MapEmbed latitude={geo.lat} longitude={geo.lng} title={geo.name} />
        </div>
      </ScrollReveal>

      <Link href="/" className="mt-10 inline-flex text-sm font-medium text-primary hover:underline">
        {t("backToJourney")}
      </Link>
    </div>
  );
}
