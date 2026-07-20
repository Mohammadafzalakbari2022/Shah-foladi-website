import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { BookingForm } from "@/components/booking-form";
import { localizedField, placeholderPackages } from "@/lib/content";
import { catalogCurrency, formatPackageCardMeta } from "@/lib/catalog-price-display";
import { createClient } from "@/lib/supabase/server";
import { Link } from "@/i18n/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { getBookingOffers } from "@/lib/booking-offers-server";
import { offerSelectValue } from "@/lib/booking-offers";
import { getSiteSettings } from "@/lib/site-settings";
import type { Locale } from "@/i18n/config";
import { absoluteUrl, buildMetadata, getSiteUrl } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";

type PackageDay = {
  day_number: number;
  title_en: string;
  title_dari?: string | null;
  title_pashto?: string | null;
  body_en?: string | null;
  body_dari?: string | null;
  body_pashto?: string | null;
  overnight_location?: string | null;
};

function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String).filter(Boolean);
  return [];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  let item = placeholderPackages.find((p) => p.slug === slug) as Record<string, unknown> | undefined;
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("packages").select("*").eq("slug", slug).maybeSingle();
    if (data) {
      item = data;
    } else if (item) {
      const { data: priceRow } = await supabase
        .from("packages")
        .select("price_from, price_currency")
        .eq("slug", slug)
        .eq("is_published", true)
        .maybeSingle();
      if (priceRow) {
        item = { ...item, price_from: priceRow.price_from, price_currency: priceRow.price_currency };
      }
    }
  } catch {
    // fallback
  }

  if (!item) {
    return buildMetadata({
      locale,
      path: `/packages/${slug}`,
      title: "Tour package",
      description: "Afghanistan tour package with Shah Foladi Travel.",
    });
  }

  const title = localizedField(item as never, locale, "title");
  const description =
    localizedField(item as never, locale, "summary") ||
    localizedField(item as never, locale, "description") ||
    title;

  return buildMetadata({
    locale,
    path: `/packages/${slug}`,
    title,
    description: String(description).slice(0, 160),
    image: typeof item.image_url === "string" ? item.image_url : null,
  });
}

export default async function PackageDetailPage({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const offers = await getBookingOffers();
  const settings = await getSiteSettings();
  const selectedValue = offers.find((o) => o.kind === "package" && o.slug === slug)
    ? offerSelectValue({ kind: "package", slug })
    : "";

  let item = placeholderPackages.find((p) => p.slug === slug) as Record<string, unknown> | undefined;
  let days: PackageDay[] = [];

  try {
    const supabase = await createClient();
    const { data } = await supabase.from("packages").select("*").eq("slug", slug).maybeSingle();
    if (data) {
      item = data;
    } else if (item) {
      const { data: priceRow } = await supabase
        .from("packages")
        .select("price_from, price_currency")
        .eq("slug", slug)
        .eq("is_published", true)
        .maybeSingle();
      if (priceRow) {
        item = { ...item, price_from: priceRow.price_from, price_currency: priceRow.price_currency };
      }
    }
    if (data?.id) {
      const { data: dayRows } = await supabase
        .from("package_days")
        .select("*")
        .eq("package_id", data.id)
        .order("day_number");
      days = (dayRows ?? []) as PackageDay[];
    }
  } catch {
    // fallback
  }

  if (!item) notFound();

  const includes = asStringArray(item.includes);
  const excludes = asStringArray(item.excludes);
  const travelStyle = (item.travel_style && typeof item.travel_style === "object"
    ? (item.travel_style as Record<string, string>)
    : {}) as Record<string, string>;
  const audience = String(
    (locale === "dari" && item.audience_dari) ||
      (locale === "ps" && item.audience_pashto) ||
      item.audience_en ||
      "",
  );
  const notes = String(
    (locale === "dari" && item.important_notes_dari) ||
      (locale === "ps" && item.important_notes_pashto) ||
      item.important_notes_en ||
      "",
  );

  const title = localizedField(item as never, locale, "title");
  const summary =
    localizedField(item as never, locale, "description") ||
    localizedField(item as never, locale, "summary");

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 md:px-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TouristTrip",
          name: title,
          description: summary,
          url: absoluteUrl(locale, `/packages/${slug}`),
          image:
            typeof item.image_url === "string" && item.image_url
              ? item.image_url.startsWith("http")
                ? item.image_url
                : `${getSiteUrl()}${item.image_url}`
              : undefined,
          provider: {
            "@type": "TravelAgency",
            name: "Shah Foladi Travel",
            url: getSiteUrl(),
          },
          offers:
            item.price_from != null
              ? {
                  "@type": "Offer",
                  price: item.price_from,
                  priceCurrency: catalogCurrency(
                    typeof item.price_currency === "string" ? item.price_currency : null,
                  ),
                  url: absoluteUrl(locale, `/packages/${slug}`),
                }
              : undefined,
        }}
      />
      <Breadcrumbs
        items={[
          { label: t("nav.home"), href: "/" },
          { label: t("pages.packages"), href: "/packages" },
          { label: title },
        ]}
      />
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

      <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">{t("packageDetail.tourItinerary")}</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">
        {localizedField(item as never, locale, "title")}
      </h1>
      {typeof item.route_label === "string" && item.route_label && (
        <p className="mt-2 text-secondary font-medium">{item.route_label}</p>
      )}
      <p className="mt-3 text-muted-foreground">
        {formatPackageCardMeta({
          price_from: typeof item.price_from === "number" ? item.price_from : null,
          price_currency: typeof item.price_currency === "string" ? item.price_currency : null,
          duration_days: typeof item.duration_days === "number" ? item.duration_days : null,
          fromLabel: t("common.from"),
          daysLabel: t("common.days"),
          locale,
        })}
      </p>
      <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
        {localizedField(item as never, locale, "description") || localizedField(item as never, locale, "summary")}
      </p>

      <div className="mt-10 rounded-3xl border border-border bg-muted/20 p-6">
        <h2 className="text-xl font-semibold">{t("packageDetail.upcomingGroups")}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{t("packageDetail.upcomingGroupsDesc")}</p>
        <Link href="/upcoming-tours" className="mt-4 inline-flex text-sm font-medium text-primary hover:underline">
          {t("nav.upcomingTours")}
        </Link>
      </div>

      {notes && (
        <section className="mt-10">
          <h2 className="text-xl font-semibold">{t("packageDetail.importantNotes")}</h2>
          <p className="mt-3 text-muted-foreground leading-relaxed">{notes}</p>
        </section>
      )}

      {audience && (
        <section className="mt-10">
          <h2 className="text-xl font-semibold">{t("packageDetail.whoFor")}</h2>
          <p className="mt-3 text-muted-foreground leading-relaxed">{audience}</p>
        </section>
      )}

      {Object.keys(travelStyle).length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-semibold">{t("packageDetail.travelStyle")}</h2>
          <ul className="mt-3 space-y-2 text-muted-foreground">
            {Object.entries(travelStyle).map(([key, value]) => (
              <li key={key}>
                <span className="font-medium capitalize text-foreground">{key}: </span>
                {value}
              </li>
            ))}
          </ul>
        </section>
      )}

      {(includes.length > 0 || excludes.length > 0) && (
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {includes.length > 0 && (
            <section>
              <h2 className="text-xl font-semibold">{t("packageDetail.included")}</h2>
              <ul className="mt-3 list-disc space-y-1 ps-5 text-muted-foreground">
                {includes.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </section>
          )}
          {excludes.length > 0 && (
            <section>
              <h2 className="text-xl font-semibold">{t("packageDetail.notIncluded")}</h2>
              <ul className="mt-3 list-disc space-y-1 ps-5 text-muted-foreground">
                {excludes.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {days.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-semibold tracking-tight">{t("packageDetail.itinerary")}</h2>
          <div className="mt-6 space-y-4">
            {days.map((day) => (
              <article key={day.day_number} className="rounded-2xl border border-border bg-card p-5">
                <h3 className="font-semibold">
                  {t("packageDetail.day")} {day.day_number}: {localizedField(day, locale, "title")}
                </h3>
                {day.overnight_location && (
                  <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">
                    {t("packageDetail.overnight")}: {day.overnight_location}
                  </p>
                )}
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {localizedField(day, locale, "body")}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      <div className="mt-12">
        <h2 className="mb-6 text-2xl font-semibold">{t("common.bookNow")}</h2>
        {typeof item.reference_code === "string" && item.reference_code ? (
          <p className="mb-4 text-sm text-muted-foreground">
            {t("booking.reference")}: <span className="font-mono font-semibold text-primary">{item.reference_code}</span>
          </p>
        ) : null}
        <BookingForm
          offers={offers}
          selectedValue={selectedValue}
          whatsapp={settings.whatsapp ?? "+93700000000"}
          whatsappNote={settings.payment_whatsapp_note_en}
          hesabPayEnabled={settings.hesabpay_enabled}
        />
      </div>
    </div>
  );
}
