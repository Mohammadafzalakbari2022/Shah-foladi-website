import type { SiteSettings } from "@/lib/site-settings";

export function SiteFooterClient({ settings }: { settings: SiteSettings }) {
  const wa = settings.whatsapp?.replace(/\D/g, "") ?? "937000000000";
  const socials = [
    { key: "TikTok", url: settings.social_tiktok },
    { key: "Instagram", url: settings.social_instagram },
    { key: "Facebook", url: settings.social_facebook },
    { key: "X", url: settings.social_x },
    { key: "YouTube", url: settings.social_youtube },
    { key: "LinkedIn", url: settings.social_linkedin },
  ].filter((s) => s.url);

  return (
    <footer className="mt-auto border-t border-border bg-muted/30">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 md:px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-lg font-semibold">Shah Foladi</p>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">Travel Agency & Tour Guide</p>
            <p className="mt-4 text-xs text-muted-foreground">© {new Date().getFullYear()} Shah Foladi.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {socials.map((s) => (
              <a key={s.key} href={s.url!} target="_blank" rel="noreferrer" className="text-sm underline-offset-4 hover:underline">
                {s.key}
              </a>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <a
            href={`https://wa.me/${wa}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center rounded-full bg-emerald-600 px-4 py-2 text-sm font-medium text-white"
          >
            WhatsApp
          </a>
          {settings.telegram_url && (
            <a href={settings.telegram_url} target="_blank" rel="noreferrer" className="text-sm underline">
              Telegram
            </a>
          )}
          {settings.email && (
            <a href={`mailto:${settings.email}`} className="text-sm underline">
              Email
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
