import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContactForm } from "@/components/contact-form";
import { SocialLinks } from "@/components/social-links";
import { getSiteSettings } from "@/lib/site-settings";
import { MessageCircle, Mail, Phone, MapPin } from "lucide-react";
import type { Locale } from "@/i18n/config";

export default async function ContactPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("contact");
  const settings = await getSiteSettings();
  const wa = settings.whatsapp?.replace(/\D/g, "") ?? "937000000000";

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 md:px-6">
      <h1 className="text-4xl font-semibold tracking-tight">{t("title")}</h1>
      <p className="mt-4 text-muted-foreground">{t("subtitle")}</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {settings.phone && (
          <a href={`tel:${settings.phone}`} className="flex items-center gap-3 rounded-2xl border border-border p-4 transition hover:bg-muted/50">
            <Phone className="h-5 w-5 text-primary" />
            <span className="text-sm">{settings.phone}</span>
          </a>
        )}
        {settings.email && (
          <a href={`mailto:${settings.email}`} className="flex items-center gap-3 rounded-2xl border border-border p-4 transition hover:bg-muted/50">
            <Mail className="h-5 w-5 text-primary" />
            <span className="text-sm">{settings.email}</span>
          </a>
        )}
        <a
          href={`https://wa.me/${wa}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-2xl border border-border p-4 transition hover:bg-muted/50"
        >
          <MessageCircle className="h-5 w-5 text-emerald-600" />
          <span className="text-sm">WhatsApp</span>
        </a>
        {settings.address_en && (
          <div className="flex items-center gap-3 rounded-2xl border border-border p-4">
            <MapPin className="h-5 w-5 text-primary" />
            <span className="text-sm">{settings.address_en}</span>
          </div>
        )}
      </div>

      <div className="mt-8 rounded-2xl border border-border bg-muted/20 p-5">
        <p className="text-sm font-medium">Connect on social media</p>
        <p className="mt-1 text-sm text-muted-foreground">Follow Shah Foladi for travel updates and inspiration.</p>
        <SocialLinks settings={settings} className="mt-4" />
      </div>

      <div className="mt-8">
        <ContactForm />
      </div>
    </div>
  );
}
