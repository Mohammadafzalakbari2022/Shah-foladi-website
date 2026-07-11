import { renderListPage } from "@/lib/list-page";
import { placeholderPackages } from "@/lib/content";
import type { Locale } from "@/i18n/config";

export default function PackagesPage({ params }: { params: Promise<{ locale: Locale }> }) {
  return renderListPage({
    params,
    table: "packages",
    titleKey: "pages.packages",
    basePath: "/packages",
    fallback: placeholderPackages,
  });
}
