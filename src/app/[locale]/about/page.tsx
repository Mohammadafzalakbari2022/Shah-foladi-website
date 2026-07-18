import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getSiteSettings } from "@/lib/site-settings";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";
import { staticPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  return staticPageMetadata(params, "/about", "aboutTitle", "aboutDescription");
}

export default async function AboutPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const settings = await getSiteSettings();

  const teaser =
    (locale === "dari" && settings.about_teaser_dari) ||
    (locale === "ps" && settings.about_teaser_pashto) ||
    settings.about_teaser_en ||
    t("about.body");

  const whyUs = Array.isArray(settings.why_us) && settings.why_us.length > 0 ? settings.why_us : null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 md:px-6">
      <h1 className="text-4xl font-semibold tracking-tight">{t("about.title")}</h1>
      <p className="mt-6 text-lg leading-relaxed text-muted-foreground">{teaser}</p>

      {whyUs && (
        <section className="mt-12 space-y-6">
          <h2 className="text-2xl font-semibold tracking-tight">{t("sections.whyUs")}</h2>
          <div className="grid gap-4">
            {whyUs.map((item) => (
              <article key={item.title} className="rounded-2xl border border-border bg-card p-5">
                <h3 className="font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{item.body}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/team" className="rounded-full border border-border px-5 py-2.5 text-sm hover:bg-muted">
          {t("nav.team")}
        </Link>
        <Link href="/contact" className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">
          {t("nav.contact")}
        </Link>
      </div>
    </div>
  );
}
