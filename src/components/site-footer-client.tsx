"use client";

import type { SiteSettings } from "@/lib/site-settings";
import { FooterContactLinks, SocialLinks } from "@/components/social-links";
import { PwaInstallButton } from "@/components/pwa-install-button";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function SiteFooterClient({ settings }: { settings: SiteSettings }) {
  const t = useTranslations("footer");
  const tBrand = useTranslations();
  const tNav = useTranslations("nav");
  const tContact = useTranslations("contact");

  const explore = [
    { href: "/", label: tNav("home") },
    { href: "/packages", label: tNav("packages") },
    { href: "/destinations", label: tNav("destinations") },
    { href: "/services", label: tNav("services") },
    { href: "/upcoming-tours", label: tNav("upcomingTours") },
  ] as const;

  const company = [
    { href: "/about", label: tNav("aboutUs") },
    { href: "/team", label: tNav("team") },
    { href: "/gallery", label: tNav("gallery") },
    { href: "/blog", label: tNav("articles") },
    { href: "/faq", label: tNav("faq") },
    { href: "/contact", label: tNav("contact") },
    { href: "/book", label: tNav("book") },
  ] as const;

  return (
    <footer className="mt-auto border-t border-border bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 pt-10 pb-4 md:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <p className="font-display text-lg font-semibold tracking-tight">{tBrand("brand")}</p>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">{t("agencyLine")}</p>
            <p className="mt-4 text-xs text-muted-foreground">
              © {new Date().getFullYear()} Shah Foladi. {t("rights")}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{t("explore")}</p>
            <ul className="mt-3 space-y-2">
              {explore.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm hover:text-primary hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{t("company")}</p>
            <ul className="mt-3 space-y-2">
              {company.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm hover:text-primary hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{t("followUs")}</p>
            <SocialLinks settings={settings} />
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <FooterContactLinks
                settings={settings}
                labels={{
                  whatsapp: tContact("whatsappHelp"),
                  telegram: tContact("telegram"),
                  email: settings.email ?? tContact("email"),
                }}
              />
            </div>
          </div>
        </div>

        {/* Install CTA pinned to the absolute bottom of the footer */}
        <div className="mt-10 border-t border-border pt-5 pb-2">
          <div className="mx-auto flex max-w-xl flex-col items-center gap-3 text-center sm:flex-row sm:justify-between sm:text-start">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {t("getTheApp")}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{t("installHint")}</p>
            </div>
            <PwaInstallButton className="w-full sm:w-auto" />
          </div>
        </div>
      </div>
    </footer>
  );
}
