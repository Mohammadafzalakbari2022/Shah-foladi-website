import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { localizedField, placeholderBlog } from "@/lib/content";
import { createClient } from "@/lib/supabase/server";
import type { Locale } from "@/i18n/config";
import { absoluteUrl, buildMetadata, getSiteUrl } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  let item = placeholderBlog.find((b) => b.slug === slug);
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("blog_posts").select("*").eq("slug", slug).maybeSingle();
    if (data) item = data;
  } catch {
    // fallback
  }
  const title = item ? localizedField(item, locale, "title") : "Article";
  const description = item
    ? localizedField(item, locale, "excerpt") || localizedField(item, locale, "content") || title
    : "Travel article from Shah Foladi.";
  return buildMetadata({
    locale,
    path: `/blog/${slug}`,
    title,
    description: String(description).slice(0, 160),
    image: item?.image_url || null,
    type: "article",
  });
}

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
  const title = localizedField(item, locale, "title");

  return (
    <article className="mx-auto max-w-3xl px-4 py-16 md:px-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: title,
          description: localizedField(item, locale, "excerpt") || body.slice(0, 160),
          image: item.image_url || undefined,
          url: absoluteUrl(locale, `/blog/${slug}`),
          author: { "@type": "Organization", name: "Shah Foladi Travel", url: getSiteUrl() },
          publisher: {
            "@type": "Organization",
            name: "Shah Foladi Travel",
            logo: `${getSiteUrl()}/brand/logo-transparent.png`,
          },
        }}
      />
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
