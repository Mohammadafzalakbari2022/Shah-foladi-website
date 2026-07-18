import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ScrollReveal } from "@/components/scroll-reveal";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { GalleryBrowser } from "@/components/gallery-browser";
import { localizedField, placeholderGallery } from "@/lib/content";
import { createClient } from "@/lib/supabase/server";
import type { Locale } from "@/i18n/config";
import { staticPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  return staticPageMetadata(params, "/gallery", "galleryTitle", "galleryDescription");
}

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
      <Breadcrumbs items={[{ label: t("nav.home"), href: "/" }, { label: t("pages.gallery") }]} />
      <ScrollReveal>
        <h1 className="mb-3 text-4xl font-semibold tracking-tight">{t("pages.gallery")}</h1>
        <p className="mb-10 max-w-2xl text-muted-foreground">{t("pages.galleryDesc")}</p>
      </ScrollReveal>
      <GalleryBrowser
        allLabel={t("search.all")}
        items={items.map((item) => ({
          image_url: item.image_url!,
          title: localizedField(item, locale, "title") || null,
          location_tag: "location_tag" in item ? (item.location_tag as string | null) : null,
        }))}
      />
    </div>
  );
}
