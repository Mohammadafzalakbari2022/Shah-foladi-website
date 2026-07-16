import { HeroCarousel } from "@/components/hero-carousel";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ContentCard } from "@/components/content-card";
import { localizedField, placeholderPackages } from "@/lib/content";
import { createClient } from "@/lib/supabase/server";
import type { Locale } from "@/i18n/config";
import type { LucideIcon } from "lucide-react";
import { Compass, MapPinned, ShieldCheck } from "lucide-react";
import { JourneyMapLoader } from "@/components/journey/journey-map-loader";
import { GlobeMapLoader } from "@/components/journey/globe-map-loader";
import { ScrollReveal } from "@/components/scroll-reveal";

const HERO_FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600",
  "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1600",
  "https://images.unsplash.com/photo-1476514525535-07fb3bf4b417?w=1600",
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1600",
];

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  let packages = placeholderPackages;
  let heroImages = HERO_FALLBACK_IMAGES;
  let journeyStops: Array<{
    id: string;
    province_name: string;
    title_en: string;
    description_en: string | null;
    image_url: string | null;
    map_x: number;
    map_y: number;
    sort_order: number;
  }> = [];

  try {
    const supabase = await createClient();
    const { data } = await supabase.from("packages").select("*").eq("is_published", true).limit(6);
    if (data?.length) packages = data;

    const { data: gallery } = await supabase
      .from("gallery_images")
      .select("image_url")
      .eq("is_published", true)
      .order("sort_order")
      .limit(6);
    const galleryUrls = (gallery ?? []).map((g) => g.image_url).filter(Boolean) as string[];
    if (galleryUrls.length >= 2) heroImages = galleryUrls;

    const { data: route } = await supabase
      .from("journey_routes")
      .select("id")
      .eq("is_active", true)
      .eq("is_published", true)
      .maybeSingle();
    if (route) {
      const { data: stops } = await supabase
        .from("journey_stops")
        .select("*")
        .eq("route_id", route.id)
        .order("sort_order");
      if (stops?.length) journeyStops = stops;
    }
  } catch {
    // fallback placeholders
  }

  return (
    <div>
      <HeroCarousel images={heroImages}>
        <div className="mx-auto max-w-7xl px-4 py-28 text-white md:px-6 md:py-36">
          <p className="mb-4 text-sm uppercase tracking-[0.35em] text-white/70">{t("tagline")}</p>
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight md:text-6xl">{t("hero.title")}</h1>
          <p className="mt-6 max-w-2xl text-lg text-white/85">{t("hero.subtitle")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/packages" className="rounded-full bg-white px-6 py-3 text-sm font-medium text-black">
              {t("hero.ctaPrimary")}
            </Link>
            <Link href="/book" className="rounded-full border border-white/40 px-6 py-3 text-sm font-medium text-white">
              {t("hero.ctaSecondary")}
            </Link>
          </div>
        </div>
      </HeroCarousel>

      {journeyStops.length >= 2 && <JourneyMapLoader stops={journeyStops} />}

      {journeyStops.length >= 2 && (
        <div className="border-t border-amber-500/30 bg-amber-500/5 py-2 text-center text-xs text-amber-600">
          3D Globe Preview ↓
        </div>
      )}
      {journeyStops.length >= 2 && <GlobeMapLoader stops={journeyStops} />}

      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6">
        <ScrollReveal>
          <div className="mb-10 max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight">{t("sections.featuredPackages")}</h2>
            <p className="mt-3 text-muted-foreground">{t("sections.featuredPackagesDesc")}</p>
          </div>
        </ScrollReveal>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {packages.map((item, i) => (
            <ScrollReveal key={item.slug} delay={i * 80} variant={i % 3 === 0 ? "scale" : i % 3 === 1 ? "slide" : "rise"}>
              <ContentCard
                href={`/packages/${item.slug}`}
                title={localizedField(item, locale, "title")}
                summary={localizedField(item, locale, "summary")}
                imageUrl={item.image_url}
                meta={`${t("common.from")} $${item.price_from} · ${item.duration_days} ${t("common.days")}`}
                cta={t("common.learnMore")}
              />
            </ScrollReveal>
          ))}
        </div>
      </section>

      <section className="bg-muted/30 py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <ScrollReveal>
            <div className="mb-10 max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-tight">{t("sections.whyUs")}</h2>
              <p className="mt-3 text-muted-foreground">{t("sections.whyUsDesc")}</p>
            </div>
          </ScrollReveal>
          <div className="grid gap-6 md:grid-cols-3">
            <ScrollReveal delay={0}>
              <Feature icon={Compass} title={t("features.expertGuides")} body={t("features.expertGuidesDesc")} />
            </ScrollReveal>
            <ScrollReveal delay={100}>
              <Feature icon={MapPinned} title={t("features.curatedStays")} body={t("features.curatedStaysDesc")} />
            </ScrollReveal>
            <ScrollReveal delay={200}>
              <Feature icon={ShieldCheck} title={t("features.personalSupport")} body={t("features.personalSupportDesc")} />
            </ScrollReveal>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6">
        <ScrollReveal>
          <div className="rounded-[2rem] bg-primary px-8 py-12 text-primary-foreground md:px-12">
            <h2 className="text-3xl font-semibold tracking-tight">{t("sections.ctaTitle")}</h2>
            <p className="mt-4 max-w-2xl text-primary-foreground/85">{t("sections.ctaDesc")}</p>
            <Link href="/book" className="mt-8 inline-flex rounded-full bg-white px-6 py-3 text-sm font-medium text-black">
              {t("nav.book")}
            </Link>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}

function Feature({
  icon: Icon,
  title,
  body,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-3xl border border-border bg-card p-6">
      <Icon className="mb-4 h-6 w-6 text-primary" />
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
    </div>
  );
}
