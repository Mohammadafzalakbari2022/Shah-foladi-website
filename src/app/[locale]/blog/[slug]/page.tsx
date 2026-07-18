import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { localizedField, placeholderBlog } from "@/lib/content";
import { createClient } from "@/lib/supabase/server";
import type { Locale } from "@/i18n/config";

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("blog");

  let item = placeholderBlog.find((b) => b.slug === slug);
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("blog_posts").select("*").eq("slug", slug).maybeSingle();
    if (data) item = data;
  } catch {
    // fallback
  }

  if (!item) notFound();

  const body = localizedField(item, locale, "content") || localizedField(item, locale, "excerpt");

  return (
    <article className="mx-auto max-w-3xl px-4 py-16 md:px-6">
      {item.image_url && (
        <div className="media-zoom group relative mb-8 aspect-[16/7] rounded-[2rem]">
          <Image src={item.image_url} alt={localizedField(item, locale, "title")} fill className="object-cover" priority />
        </div>
      )}
      <h1 className="text-4xl font-semibold tracking-tight">{localizedField(item, locale, "title")}</h1>
      <p className="mt-6 whitespace-pre-line text-lg leading-relaxed text-muted-foreground">{body}</p>
      <Link href="/blog" className="mt-10 inline-flex text-sm font-medium text-primary hover:underline">
        {t("back")}
      </Link>
    </article>
  );
}
