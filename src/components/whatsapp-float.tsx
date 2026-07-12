"use client";

import { useTranslations } from "next-intl";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";

type WhatsAppFloatProps = {
  whatsapp: string;
};

export function WhatsAppFloat({ whatsapp }: WhatsAppFloatProps) {
  const t = useTranslations("contact");
  const wa = whatsapp.replace(/\D/g, "") || "937000000000";

  return (
    <a
      href={`https://wa.me/${wa}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-10 end-4 z-50 flex max-w-[calc(100vw-2rem)] items-center gap-2 sm:end-5 sm:bottom-12"
      aria-label={t("whatsappHelp")}
    >
      <WhatsAppIcon className="h-9 w-9 shrink-0 text-[#25D366] drop-shadow-md sm:h-10 sm:w-10" />
      <span className="truncate text-xs font-medium text-foreground drop-shadow-sm sm:text-sm">{t("whatsappHelp")}</span>
    </a>
  );
}
