"use client";

import dynamic from "next/dynamic";

const ScrollJourneyMap = dynamic(
  () => import("@/components/journey/scroll-journey-map").then((m) => m.ScrollJourneyMap),
  {
    ssr: false,
    loading: () => <div className="h-screen w-full bg-slate-950" aria-hidden />,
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

export function JourneyMapLoader({ stops }: { stops: Stop[] }) {
  return <ScrollJourneyMap stops={stops} />;
}
