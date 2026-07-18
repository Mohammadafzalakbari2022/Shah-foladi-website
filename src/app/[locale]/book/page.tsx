import { getTranslations, setRequestLocale } from "next-intl/server";
import { BookingForm } from "@/components/booking-form";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { OfflinePaymentInfo } from "@/components/offline-payment-info";
import { getBookingOffers } from "@/lib/booking-offers-server";
import { getSiteSettings } from "@/lib/site-settings";
import type { Locale } from "@/i18n/config";

export default async function BookPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("booking");
  const tNav = await getTranslations("nav");
  const offers = await getBookingOffers();
  const settings = await getSiteSettings();

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 md:px-6">
      <Breadcrumbs items={[{ label: tNav("home"), href: "/" }, { label: t("title") }]} />
      <h1 className="text-4xl font-semibold tracking-tight">{t("title")}</h1>
      <p className="mt-4 max-w-3xl text-muted-foreground">{t("subtitle")}</p>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <BookingForm
          offers={offers}
          whatsapp={settings.whatsapp ?? "+93700000000"}
          whatsappNote={settings.payment_whatsapp_note_en}
        />
        <OfflinePaymentInfo settings={settings} locale={locale} title={t("paymentInfoTitle")} />
      </div>
    </div>
  );
}
