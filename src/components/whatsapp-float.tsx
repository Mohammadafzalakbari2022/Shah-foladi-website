"use client";

import { MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";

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
      className="fixed bottom-5 end-5 z-50 flex max-w-[calc(100vw-2.5rem)] items-center gap-2.5 rounded-full bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-emerald-900/20 transition hover:bg-emerald-700 hover:shadow-xl"
      aria-label={t("whatsappHelp")}
    >
      <MessageCircle className="h-5 w-5 shrink-0" />
      <span className="truncate">{t("whatsappHelp")}</span>
    </a>
  );
}
