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
      className="fixed bottom-5 end-5 z-50 flex max-w-[calc(100vw-2.5rem)] items-center gap-2.5 rounded-full bg-[#25D366] px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-emerald-900/25 transition hover:bg-[#20bd5a] hover:shadow-xl"
      aria-label={t("whatsappHelp")}
    >
      <WhatsAppIcon className="h-5 w-5 shrink-0" />
      <span className="truncate">{t("whatsappHelp")}</span>
    </a>
  );
}
