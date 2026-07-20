"use client";

import { useEffect } from "react";
import { useLocale } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { PREFETCH_ROUTES } from "@/lib/cache-config";

type RoutePrefetcherProps = {
  /** Extra paths (e.g. top package slugs) prefetched after core routes. */
  extraRoutes?: string[];
};

export function RoutePrefetcher({ extraRoutes = [] }: RoutePrefetcherProps) {
  const router = useRouter();
  const locale = useLocale();

  useEffect(() => {
    const routes = [...PREFETCH_ROUTES, ...extraRoutes];
    let cancelled = false;

    const prefetchAll = () => {
      if (cancelled) return;
      for (const href of routes) {
        try {
          router.prefetch(href);
        } catch {
          // Ignore prefetch failures on unsupported paths
        }
      }
    };

    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(prefetchAll, { timeout: 3500 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback(id);
      };
    }

    const timer = window.setTimeout(prefetchAll, 1200);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [router, locale, extraRoutes.join("\0")]);

  return null;
}
