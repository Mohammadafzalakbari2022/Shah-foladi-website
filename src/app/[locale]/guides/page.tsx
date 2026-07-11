import { renderListPage } from "@/lib/list-page";
import { placeholderGuides } from "@/lib/content";
import type { Locale } from "@/i18n/config";

export default function GuidesPage({ params }: { params: Promise<{ locale: Locale }> }) {
  return renderListPage({
    params,
    table: "guides",
    titleKey: "pages.guides",
    basePath: "/guides",
    fallback: placeholderGuides,
    field: "name",
  });
}
