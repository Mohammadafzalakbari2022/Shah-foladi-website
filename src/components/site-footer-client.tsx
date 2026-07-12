"use client";

import type { SiteSettings } from "@/lib/site-settings";
import { FooterContactLinks, SocialLinks } from "@/components/social-links";
import { PwaInstallButton } from "@/components/pwa-install-button";
import { useTranslations } from "next-intl";

export function SiteFooterClient({ settings }: { settings: SiteSettings }) {
  const t = useTranslations("footer");
  const tBrand = useTranslations();
  const tContact = useTranslations("contact");

  return (
    <footer className="mt-auto border-t border-border bg-muted/30">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 md:px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-lg font-semibold">{tBrand("brand")}</p>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">{t("agencyLine")}</p>
            <p className="mt-4 text-xs text-muted-foreground">© {new Date().getFullYear()} Shah Foladi. {t("rights")}</p>
          </div>
          <div className="space-y-3">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{t("followUs")}</p>
            <SocialLinks settings={settings} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <FooterContactLinks
            settings={settings}
            labels={{
              whatsapp: tContact("whatsappHelp"),
              telegram: tContact("telegram"),
              email: settings.email ?? tContact("email"),
            }}
          />
          <PwaInstallButton />
        </div>
      </div>
    </footer>
  );
}
