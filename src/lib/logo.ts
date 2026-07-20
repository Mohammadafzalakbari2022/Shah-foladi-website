import { isUsableImageUrl } from "@/lib/cms-media";

/** Admin-uploaded logo only — no bundled default mark. */
export function resolveHeaderLogo(logoUrl?: string | null): string | null {
  const trimmed = logoUrl?.trim();
  return trimmed && isUsableImageUrl(trimmed) ? trimmed : null;
}

export function isRemoteLogo(src: string) {
  return src.startsWith("http://") || src.startsWith("https://");
}
