import type { MetadataRoute } from "next";
import { createPublicClient } from "@/lib/supabase/public";
import { getSiteUrl, languageAlternates, normalizePath } from "@/lib/seo";

const staticPaths = [
  "",
  "/packages",
  "/upcoming-tours",
  "/destinations",
  "/services",
  "/about",
  "/team",
  "/gallery",
  "/reviews",
  "/blog",
  "/faq",
  "/contact",
  "/book",
  "/hotels",
  "/guides",
  "/itineraries",
  "/agreements",
];

function entry(path: string, opts: { lastModified?: Date; changeFrequency: MetadataRoute.Sitemap[0]["changeFrequency"]; priority: number }) {
  const siteUrl = getSiteUrl();
  const suffix = normalizePath(path);
  // Primary URL uses English; alternates cover all locales for hreflang
  return {
    url: `${siteUrl}/en${suffix}`,
    lastModified: opts.lastModified ?? new Date(),
    changeFrequency: opts.changeFrequency,
    priority: opts.priority,
    alternates: {
      languages: languageAlternates(path),
    },
  } satisfies MetadataRoute.Sitemap[number];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];

  for (const path of staticPaths) {
    entries.push(
      entry(path, {
        changeFrequency: path === "" ? "daily" : "weekly",
        priority: path === "" ? 1 : path === "/packages" || path === "/book" ? 0.9 : 0.7,
      }),
    );
  }

  try {
    const supabase = createPublicClient();
    const [{ data: packages }, { data: destinations }, { data: posts }] = await Promise.all([
      supabase.from("packages").select("slug, updated_at").eq("is_published", true),
      supabase.from("destinations").select("slug, updated_at").eq("is_published", true),
      supabase.from("blog_posts").select("slug, updated_at").eq("is_published", true),
    ]);

    for (const row of packages ?? []) {
      entries.push(
        entry(`/packages/${row.slug}`, {
          lastModified: row.updated_at ? new Date(row.updated_at) : new Date(),
          changeFrequency: "weekly",
          priority: 0.85,
        }),
      );
    }
    for (const row of destinations ?? []) {
      entries.push(
        entry(`/destinations/${row.slug}`, {
          lastModified: row.updated_at ? new Date(row.updated_at) : new Date(),
          changeFrequency: "weekly",
          priority: 0.75,
        }),
      );
    }
    for (const row of posts ?? []) {
      entries.push(
        entry(`/blog/${row.slug}`, {
          lastModified: row.updated_at ? new Date(row.updated_at) : new Date(),
          changeFrequency: "monthly",
          priority: 0.6,
        }),
      );
    }

    // Optional catalogs — ignore if tables are missing
    for (const [table, prefix] of [
      ["hotels", "/hotels"],
      ["guides", "/guides"],
      ["itineraries", "/itineraries"],
    ] as const) {
      const { data, error } = await supabase.from(table).select("slug, updated_at").eq("is_published", true);
      if (error || !data) continue;
      for (const row of data) {
        entries.push(
          entry(`${prefix}/${row.slug}`, {
            lastModified: row.updated_at ? new Date(row.updated_at) : new Date(),
            changeFrequency: "monthly",
            priority: 0.55,
          }),
        );
      }
    }
  } catch {
    // Keep static entries if Supabase tables differ or are unavailable
  }

  return entries;
}
