"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

/** Compact Book CTA above WhatsApp on mobile. */
export function MobileBookFloat() {
  const t = useTranslations("nav");

  return (
    <Link
      href="/book"
      className="fixed bottom-[5.75rem] end-4 z-50 rounded-full bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-lg transition hover:opacity-95 sm:bottom-[6.25rem] sm:end-5 lg:hidden"
    >
      {t("book")}
    </Link>
  );
}
