import type { SiteSettings } from "@/lib/site-settings";
import { SocialLinks } from "@/components/social-links";
import { PwaInstallButton } from "@/components/pwa-install-button";
import { MessageCircle, Send, Mail } from "lucide-react";

export function SiteFooterClient({ settings }: { settings: SiteSettings }) {
  const wa = settings.whatsapp?.replace(/\D/g, "") ?? "937000000000";

  return (
    <footer className="mt-auto border-t border-border bg-muted/30">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 md:px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-lg font-semibold">Shah Foladi</p>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">Travel Agency & Tour Guide</p>
            <p className="mt-4 text-xs text-muted-foreground">© {new Date().getFullYear()} Shah Foladi.</p>
          </div>
          <div className="space-y-3">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Follow us</p>
            <SocialLinks settings={settings} />
          </div>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <a
            href={`https://wa.me/${wa}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>
          {settings.telegram_url && (
            <a
              href={settings.telegram_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm underline-offset-4 hover:underline"
            >
              <Send className="h-4 w-4" />
              Telegram
            </a>
          )}
          {settings.email && (
            <a href={`mailto:${settings.email}`} className="inline-flex items-center gap-2 text-sm underline-offset-4 hover:underline">
              <Mail className="h-4 w-4" />
              {settings.email}
            </a>
          )}
          <PwaInstallButton />
        </div>
      </div>
    </footer>
  );
}
