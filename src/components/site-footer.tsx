"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PwaInstallButton } from "./pwa-install-button";

export function SiteFooter() {
  const t = useTranslations();

  return (
    <footer className="mt-auto border-t border-border bg-muted/30">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 md:flex-row md:items-center md:justify-between md:px-6">
        <div>
          <p className="text-lg font-semibold">{t("brand")}</p>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">{t("tagline")}</p>
          <p className="mt-4 text-xs text-muted-foreground">
            © {new Date().getFullYear()} {t("brand")}. {t("footer.rights")}
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <PwaInstallButton />
          <a
            href="https://wa.me/937000000000"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center rounded-full bg-emerald-600 px-4 py-2 text-sm font-medium text-white"
          >
            {t("footer.whatsapp")}
          </a>
          <Link href="/contact" className="text-sm underline-offset-4 hover:underline">
            {t("nav.contact")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
