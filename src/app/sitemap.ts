import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";
import { locales } from "@/i18n/config";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://shah-foladi-website.vercel.app";

const staticPaths = [
  "",
  "/packages",
  "/upcoming-tours",
  "/destinations",
  "/services",
  "/about",
  "/team",
  "/gallery",
  "/blog",
  "/faq",
  "/contact",
  "/book",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    for (const path of staticPaths) {
      entries.push({
        url: `${siteUrl}/${locale}${path}`,
        lastModified: new Date(),
        changeFrequency: path === "" ? "daily" : "weekly",
        priority: path === "" ? 1 : 0.7,
      });
    }
  }

  try {
    const supabase = await createClient();
    const [{ data: packages }, { data: destinations }, { data: posts }] = await Promise.all([
      supabase.from("packages").select("slug, updated_at").eq("is_published", true),
      supabase.from("destinations").select("slug, updated_at").eq("is_published", true),
      supabase.from("blog_posts").select("slug, updated_at").eq("is_published", true),
    ]);

    for (const locale of locales) {
      for (const row of packages ?? []) {
        entries.push({
          url: `${siteUrl}/${locale}/packages/${row.slug}`,
          lastModified: row.updated_at ? new Date(row.updated_at) : new Date(),
          changeFrequency: "weekly",
          priority: 0.8,
        });
      }
      for (const row of destinations ?? []) {
        entries.push({
          url: `${siteUrl}/${locale}/destinations/${row.slug}`,
          lastModified: row.updated_at ? new Date(row.updated_at) : new Date(),
          changeFrequency: "weekly",
          priority: 0.7,
        });
      }
      for (const row of posts ?? []) {
        entries.push({
          url: `${siteUrl}/${locale}/blog/${row.slug}`,
          lastModified: row.updated_at ? new Date(row.updated_at) : new Date(),
          changeFrequency: "monthly",
          priority: 0.6,
        });
      }
    }
  } catch {
    // static entries only
  }

  return entries;
}
