import { renderListPage } from "@/lib/list-page";
import { placeholderItineraries } from "@/lib/content";
import type { Locale } from "@/i18n/config";

export default function ItinerariesPage({ params }: { params: Promise<{ locale: Locale }> }) {
  return renderListPage({
    params,
    table: "itineraries",
    titleKey: "pages.itineraries",
    basePath: "/itineraries",
    fallback: placeholderItineraries,
  });
}
