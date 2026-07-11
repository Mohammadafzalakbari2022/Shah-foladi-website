import { renderListPage } from "@/lib/list-page";
import { placeholderBlog } from "@/lib/content";
import type { Locale } from "@/i18n/config";

export default function BlogPage({ params }: { params: Promise<{ locale: Locale }> }) {
  return renderListPage({
    params,
    table: "blog_posts",
    titleKey: "pages.blog",
    basePath: "/blog",
    fallback: placeholderBlog,
  });
}
