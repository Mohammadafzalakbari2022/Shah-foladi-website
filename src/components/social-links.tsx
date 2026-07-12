import type { SiteSettings } from "@/lib/site-settings";
import { cn } from "@/lib/utils";

type SocialKey = "tiktok" | "instagram" | "facebook" | "x" | "youtube" | "linkedin";

const SOCIAL_CONFIG: Array<{
  key: SocialKey;
  label: string;
  field: keyof Pick<
    SiteSettings,
    | "social_tiktok"
    | "social_instagram"
    | "social_facebook"
    | "social_x"
    | "social_youtube"
    | "social_linkedin"
  >;
}> = [
  { key: "tiktok", label: "TikTok", field: "social_tiktok" },
  { key: "instagram", label: "Instagram", field: "social_instagram" },
  { key: "facebook", label: "Facebook", field: "social_facebook" },
  { key: "x", label: "X", field: "social_x" },
  { key: "youtube", label: "YouTube", field: "social_youtube" },
  { key: "linkedin", label: "LinkedIn", field: "social_linkedin" },
];

function SocialIcon({ type, className }: { type: SocialKey; className?: string }) {
  const cls = cn("h-[1em] w-[1em]", className);
  switch (type) {
    case "tiktok":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={cls} aria-hidden>
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.75a8.18 8.18 0 0 0 4.78 1.52V6.84a4.85 4.85 0 0 1-1.01-.15z" />
        </svg>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={cls} aria-hidden>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={cls} aria-hidden>
          <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
        </svg>
      );
    case "x":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={cls} aria-hidden>
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={cls} aria-hidden>
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={cls} aria-hidden>
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 4.126 0 2.062 2.062 0 0 1-2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      );
  }
}

export function getSocialLinks(settings: SiteSettings) {
  return SOCIAL_CONFIG.map(({ key, label, field }) => ({
    key,
    label,
    url: settings[field],
  })).filter((s): s is typeof s & { url: string } => Boolean(s.url));
}

export function SocialLinks({
  settings,
  className,
  iconClassName,
  variant = "default",
}: {
  settings: SiteSettings;
  className?: string;
  iconClassName?: string;
  variant?: "default" | "compact" | "pill";
}) {
  const links = getSocialLinks(settings);
  if (links.length === 0) return null;

  const base =
    variant === "pill"
      ? "inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition hover:border-primary hover:bg-primary/10 hover:text-primary"
      : variant === "compact"
        ? "inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition hover:bg-muted hover:text-foreground"
        : "inline-flex h-10 w-10 items-center justify-center rounded-full border border-border/80 bg-muted/40 text-foreground transition hover:border-primary hover:bg-primary/10 hover:text-primary";

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {links.map((s) => (
        <a
          key={s.key}
          href={s.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={s.label}
          title={s.label}
          className={cn(base, iconClassName)}
        >
          <SocialIcon type={s.key} className="h-[18px] w-[18px]" />
        </a>
      ))}
    </div>
  );
}
