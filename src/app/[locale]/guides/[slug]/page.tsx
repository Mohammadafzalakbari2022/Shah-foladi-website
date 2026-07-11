import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { localizedField, placeholderGuides } from "@/lib/content";
import { createClient } from "@/lib/supabase/server";
import type { Locale } from "@/i18n/config";

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  let item = placeholderGuides.find((g) => g.slug === slug);
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("guides").select("*").eq("slug", slug).maybeSingle();
    if (data) item = data;
  } catch {
    // fallback
  }

  if (!item) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 md:px-6">
      <div className="flex flex-col gap-8 md:flex-row md:items-start">
        {item.image_url && (
          <div className="relative aspect-square w-full max-w-xs shrink-0 overflow-hidden rounded-[2rem]">
            <Image src={item.image_url} alt={localizedField(item, locale, "name")} fill className="object-cover" priority />
          </div>
        )}
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">{localizedField(item, locale, "name")}</h1>
          {"languages" in item && item.languages && (
            <p className="mt-2 text-sm text-muted-foreground">{item.languages}</p>
          )}
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">{localizedField(item, locale, "bio")}</p>
          <Link href="/book" className="mt-10 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground">
            {t("nav.book")}
          </Link>
        </div>
      </div>
    </div>
  );
}
