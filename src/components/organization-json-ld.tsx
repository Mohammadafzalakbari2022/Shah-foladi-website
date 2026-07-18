import { getSiteSettings } from "@/lib/site-settings";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://shah-foladi-website.vercel.app";

export async function OrganizationJsonLd() {
  const settings = await getSiteSettings();

  const data = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: "Shah Foladi Travel",
    url: siteUrl,
    logo: `${siteUrl}/brand/logo-transparent.png`,
    image: `${siteUrl}/brand/logo-transparent.png`,
    description:
      "Local Afghanistan tour company offering curated packages, destinations, and booking support.",
    telephone: settings.phone ?? undefined,
    email: settings.email ?? undefined,
    address: settings.address_en
      ? {
          "@type": "PostalAddress",
          addressLocality: settings.address_en,
          addressCountry: "AF",
        }
      : undefined,
    sameAs: [
      settings.social_facebook,
      settings.social_instagram,
      settings.social_tiktok,
      settings.social_youtube,
      settings.social_linkedin,
      settings.social_x,
      settings.tripadvisor_url,
    ].filter(Boolean),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
