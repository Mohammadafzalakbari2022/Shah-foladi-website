import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { localizedField, placeholderHotels } from "@/lib/content";
import { createClient } from "@/lib/supabase/server";
import type { Locale } from "@/i18n/config";

export default async function HotelDetailPage({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  let item = placeholderHotels.find((h) => h.slug === slug);
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("hotels").select("*").eq("slug", slug).maybeSingle();
    if (data) item = data;
  } catch {
    // fallback
  }

  if (!item) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 md:px-6">
      {item.image_url && (
        <div className="relative mb-8 aspect-[16/7] overflow-hidden rounded-[2rem]">
          <Image src={item.image_url} alt={localizedField(item, locale, "title")} fill className="object-cover" priority />
        </div>
      )}
      <h1 className="text-4xl font-semibold tracking-tight">{localizedField(item, locale, "title")}</h1>
      {"location_en" in item && item.location_en && (
        <p className="mt-2 text-muted-foreground">{item.location_en}</p>
      )}
      <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
        {localizedField(item, locale, "description") || localizedField(item, locale, "summary")}
      </p>
      <Link href="/book" className="mt-10 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground">
        {t("nav.book")}
      </Link>
    </div>
  );
}
