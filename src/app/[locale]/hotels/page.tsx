import { renderListPage } from "@/lib/list-page";
import { placeholderHotels } from "@/lib/content";
import type { Locale } from "@/i18n/config";

export default function HotelsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  return renderListPage({
    params,
    table: "hotels",
    titleKey: "pages.hotels",
    basePath: "/hotels",
    fallback: placeholderHotels,
  });
}
