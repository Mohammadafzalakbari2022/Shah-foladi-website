"use client";

import dynamic from "next/dynamic";

const GlobeJourneyMap = dynamic(
  () => import("@/components/journey/globe-journey-map").then((m) => m.GlobeJourneyMap),
  {
    ssr: false,
    loading: () => <div className="h-[85vh] w-full max-h-[700px] bg-slate-950" aria-hidden />,
  },
);

type Stop = {
  id: string;
  province_name: string;
  title_en: string;
  title_dari?: string | null;
  title_pashto?: string | null;
  description_en: string | null;
  description_dari?: string | null;
  description_pashto?: string | null;
  image_url: string | null;
  map_x: number;
  map_y: number;
  sort_order: number;
};

export function GlobeMapLoader({ stops }: { stops: Stop[] }) {
  return <GlobeJourneyMap stops={stops} />;
}
