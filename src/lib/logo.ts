/** Default header mark when Admin → Settings has no custom logo. */
export const DEFAULT_HEADER_LOGO = "/brand/logo-header.png";

export function resolveHeaderLogo(logoUrl?: string | null) {
  const trimmed = logoUrl?.trim();
  return trimmed || DEFAULT_HEADER_LOGO;
}

export function isRemoteLogo(src: string) {
  return src.startsWith("http://") || src.startsWith("https://");
}
