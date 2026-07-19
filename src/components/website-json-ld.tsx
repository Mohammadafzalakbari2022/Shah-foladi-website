import { getSiteUrl } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";

/** Helps Google understand the site + on-site search target */
export function WebsiteJsonLd() {
  const siteUrl = getSiteUrl();

  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "Shah Foladi Travel",
        url: siteUrl,
        inLanguage: ["en", "fa-AF", "ps-AF"],
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${siteUrl}/en/packages?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      }}
    />
  );
}
