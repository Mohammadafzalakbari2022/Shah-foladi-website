import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { BookingForm } from "@/components/booking-form";
import { localizedField, placeholderPackages } from "@/lib/content";
import { createClient } from "@/lib/supabase/server";
import type { Locale } from "@/i18n/config";

export default async function PackageDetailPage({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  let item = placeholderPackages.find((p) => p.slug === slug);
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("packages").select("*").eq("slug", slug).single();
    if (data) item = data;
  } catch {
    // fallback
  }

  if (!item) notFound();

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 md:px-6">
      {item.image_url && (
        <div className="relative mb-8 aspect-[16/7] overflow-hidden rounded-[2rem]">
          <Image src={item.image_url} alt={localizedField(item, locale, "title")} fill className="object-cover" priority />
        </div>
      )}
      <h1 className="text-4xl font-semibold tracking-tight">{localizedField(item, locale, "title")}</h1>
      <p className="mt-3 text-muted-foreground">
        {t("common.from")} ${item.price_from} · {item.duration_days} {t("common.days")}
      </p>
      <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
        {localizedField(item, locale, "description") || localizedField(item, locale, "summary")}
      </p>
      <div className="mt-10">
        <BookingForm reference={item.slug} />
      </div>
    </div>
  );
}
