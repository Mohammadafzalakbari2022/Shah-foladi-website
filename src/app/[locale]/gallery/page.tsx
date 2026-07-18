import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ScrollReveal } from "@/components/scroll-reveal";
import { localizedField, placeholderGallery } from "@/lib/content";
import { createClient } from "@/lib/supabase/server";
import type { Locale } from "@/i18n/config";

export default async function GalleryPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  let items = placeholderGallery;
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("gallery_images").select("*").eq("is_published", true).order("sort_order");
    if (data?.length) items = data;
  } catch {
    // placeholders
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
      <ScrollReveal>
        <h1 className="mb-10 text-4xl font-semibold tracking-tight">{t("pages.gallery")}</h1>
      </ScrollReveal>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <ScrollReveal key={index} delay={(index % 6) * 70} variant={index % 3 === 0 ? "scale" : index % 3 === 1 ? "slide" : "rise"}>
            <div className="media-zoom media-overlay group relative aspect-[4/3] rounded-3xl">
              <Image
                src={item.image_url!}
                alt={localizedField(item, locale, "title") || t("pages.gallery")}
                fill
                className="object-cover"
                sizes="33vw"
              />
            </div>
          </ScrollReveal>
        ))}
      </div>
    </div>
  );
}
