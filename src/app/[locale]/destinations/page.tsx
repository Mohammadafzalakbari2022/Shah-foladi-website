import { renderListPage } from "@/lib/list-page";
import { placeholderDestinations } from "@/lib/content";
import type { Locale } from "@/i18n/config";

export default function DestinationsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  return renderListPage({
    params,
    table: "destinations",
    titleKey: "pages.destinations",
    basePath: "/destinations",
    fallback: placeholderDestinations,
  });
}
