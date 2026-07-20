/** Shared ISR / Data Cache TTL for public CMS reads (invalidated on admin writes). */
export const CMS_CACHE_SECONDS = 3600;

/** Main public routes prefetched after first paint for instant client navigation. */
export const PREFETCH_ROUTES = [
  "/",
  "/packages",
  "/destinations",
  "/services",
  "/upcoming-tours",
  "/about",
  "/team",
  "/gallery",
  "/blog",
  "/faq",
  "/contact",
  "/book",
  "/reviews",
] as const;
