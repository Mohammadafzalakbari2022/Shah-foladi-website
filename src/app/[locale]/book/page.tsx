import { getTranslations, setRequestLocale } from "next-intl/server";
import { BookingForm } from "@/components/booking-form";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { getBookingOffers } from "@/lib/booking-offers-server";
import type { Locale } from "@/i18n/config";

export default async function BookPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("booking");
  const tNav = await getTranslations("nav");
  const offers = await getBookingOffers();

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 md:px-6">
      <Breadcrumbs items={[{ label: tNav("home"), href: "/" }, { label: t("title") }]} />
      <h1 className="text-4xl font-semibold tracking-tight">{t("title")}</h1>
      <p className="mt-4 text-muted-foreground">{t("subtitle")}</p>
      <div className="mt-8">
        <BookingForm offers={offers} />
      </div>
    </div>
  );
}
