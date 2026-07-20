/** Hoisted preload so the header logo paints on first refresh without waiting for hydration. */
export function LogoPreload({ src }: { src: string | null }) {
  if (!src) return null;
  return <link rel="preload" as="image" href={src} fetchPriority="high" />;
}
