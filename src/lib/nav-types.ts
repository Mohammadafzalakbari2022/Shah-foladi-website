/** Shared nav/catalog item shape for header, search, and CMS cache. */
export type NavTourItem = {
  slug: string;
  title_en: string;
  title_dari?: string | null;
  title_pashto?: string | null;
  summary_en?: string | null;
  route_label?: string | null;
};
