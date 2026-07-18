export type BookingOfferOption = {
  kind: "package" | "service";
  slug: string;
  reference_code: string;
  title_en: string;
  title_dari?: string | null;
  title_pashto?: string | null;
  duration_days?: number | null;
  price_from?: number | null;
};

export function offerSelectValue(option: BookingOfferOption) {
  return `${option.kind}:${option.slug}`;
}

export function parseOfferSelectValue(raw: string): { kind: "package" | "service"; slug: string } | null {
  const [kind, ...rest] = raw.split(":");
  const slug = rest.join(":").trim();
  if ((kind !== "package" && kind !== "service") || !slug) return null;
  return { kind, slug };
}

export function formatOfferLabel(option: BookingOfferOption, locale: string) {
  const title =
    (locale === "dari" && option.title_dari) ||
    (locale === "ps" && option.title_pashto) ||
    option.title_en;
  const meta =
    option.kind === "package" && option.duration_days
      ? ` · ${option.duration_days}d`
      : "";
  return `${option.reference_code} — ${title}${meta}`;
}
