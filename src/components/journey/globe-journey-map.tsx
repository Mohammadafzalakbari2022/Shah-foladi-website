"use client";

import { useEffect, useMemo, useRef, useState, useCallback, forwardRef } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/i18n/config";
import { localizedField } from "@/lib/content";
import { lookupProvince, provinceSlug } from "@/lib/journey/province-geo";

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

const EARTH_TEXTURE = "//unpkg.com/three-globe/example/img/earth-blue-marble.jpg";
const BUMP_TEXTURE = "//unpkg.com/three-globe/example/img/earth-topology.png";
const BG_TEXTURE = "//unpkg.com/three-globe/example/img/night-sky.png";
const AFGHANISTAN_CENTER = { lat: 34.5, lng: 67.5 };

const ARC_TRAVEL_MS = 3000;
const PAUSE_AT_STOP_MS = 1200;
const CAMERA_MS = 1200;

const GlobeInner = forwardRef<
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  any,
  {
    pointsData: Array<{ lat: number; lng: number; name: string; idx: number; size: number }>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    arcsData: any[];
    onReady: () => void;
  }
>(function GlobeInner({ pointsData, arcsData, onReady }, ref) {
  const [GlobeComp, setGlobeComp] = useState<React.ComponentType<Record<string, unknown>> | null>(null);

  useEffect(() => {
    import("react-globe.gl").then((mod) => {
      setGlobeComp(() => (mod.default ?? mod) as React.ComponentType<Record<string, unknown>>);
    });
  }, []);

  if (!GlobeComp) return null;

  return (
    <GlobeComp
      ref={ref}
      globeImageUrl={EARTH_TEXTURE}
      bumpImageUrl={BUMP_TEXTURE}
      backgroundImageUrl={BG_TEXTURE}
      showAtmosphere={true}
      atmosphereColor="#2dd4bf"
      atmosphereAltitude={0.2}
      backgroundColor="rgba(0,0,0,0)"
      animateIn={true}
      waitForGlobeReady={true}
      onGlobeReady={onReady}
      enablePointerInteraction={false}
      pointsData={pointsData}
      pointLat="lat"
      pointLng="lng"
      pointColor={() => "#fbbf24"}
      pointAltitude={0.03}
      pointRadius={0.35}
      pointLabel="name"
      pointsTransitionDuration={0}
      arcsData={arcsData}
      arcStartLat="startLat"
      arcStartLng="startLng"
      arcEndLat="endLat"
      arcEndLng="endLng"
      arcColor="color"
      arcDashLength={0.4}
      arcDashGap={0.15}
      arcDashAnimateTime={ARC_TRAVEL_MS}
      arcAltitudeAutoScale={0.4}
      arcStroke={0.25}
      arcCurveResolution={64}
      arcsTransitionDuration={500}
    />
  );
});

export function GlobeJourneyMap({ stops }: { stops: Stop[] }) {
  const t = useTranslations("journey");
  const locale = useLocale() as Locale;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const globeRef = useRef<any>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const [activeIdx, setActiveIdx] = useState(-1);
  const [visibleArcs, setVisibleArcs] = useState<Array<{
    startLat: number;
    startLng: number;
    endLat: number;
    endLng: number;
    color: string[];
    label: string;
  }>>([]);
  const [showCelebration, setShowCelebration] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isReady, setIsReady] = useState(false);

  const stopTitle = (stop: Stop) => localizedField(stop, locale, "title");
  const stopDescription = (stop: Stop) => localizedField(stop, locale, "description") || null;

  const sorted = useMemo(() => [...stops].sort((a, b) => a.sort_order - b.sort_order), [stops]);
  const stopsKey = sorted.map((s) => s.id).join(",");

  const geoStops = useMemo(() => {
    return sorted.map((stop) => {
      const geo = lookupProvince(stop.province_name);
      return {
        ...stop,
        lat: geo?.lat ?? AFGHANISTAN_CENTER.lat,
        lng: geo?.lng ?? AFGHANISTAN_CENTER.lng,
      };
    });
  }, [sorted]);

  const pointsData = useMemo(() => {
    return geoStops.map((stop, i) => ({
      lat: stop.lat,
      lng: stop.lng,
      name: stop.province_name,
      idx: i,
      size: 0.08,
    }));
  }, [geoStops]);

  const active = activeIdx >= 0 ? sorted[activeIdx] : null;

  const clearAllTimeouts = useCallback(() => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
  }, []);

  const startJourney = useCallback(() => {
    clearAllTimeouts();
    setVisibleArcs([]);
    setActiveIdx(-1);
    setShowCelebration(false);

    const globe = globeRef.current;
    if (!globe || geoStops.length < 2) return;

    globe.pointOfView(
      { lat: AFGHANISTAN_CENTER.lat, lng: AFGHANISTAN_CENTER.lng, altitude: 1.2 },
      0,
    );

    let cumulativeDelay = 800;

    for (let i = 0; i < geoStops.length; i++) {
      const idx = i;
      const t1 = setTimeout(() => {
        setActiveIdx(idx);
      }, cumulativeDelay);
      timeoutsRef.current.push(t1);
      cumulativeDelay += PAUSE_AT_STOP_MS;

      if (i < geoStops.length - 1) {
        const from = geoStops[i];
        const to = geoStops[i + 1];

        const t2 = setTimeout(() => {
          setVisibleArcs((prev) => [
            ...prev,
            {
              startLat: from.lat,
              startLng: from.lng,
              endLat: to.lat,
              endLng: to.lng,
              color: ["#2dd4bf", "#fbbf24"],
              label: `${from.province_name} → ${to.province_name}`,
            },
          ]);

          globe.pointOfView(
            {
              lat: (from.lat + to.lat) / 2,
              lng: (from.lng + to.lng) / 2,
              altitude: 0.9,
            },
            CAMERA_MS,
          );
        }, cumulativeDelay);
        timeoutsRef.current.push(t2);
        cumulativeDelay += ARC_TRAVEL_MS + PAUSE_AT_STOP_MS;
      }
    }

    const finalT = setTimeout(() => {
      setShowCelebration(true);
      globe.pointOfView(
        { lat: AFGHANISTAN_CENTER.lat, lng: AFGHANISTAN_CENTER.lng, altitude: 2.0 },
        2000,
      );
    }, cumulativeDelay);
    timeoutsRef.current.push(finalT);
  }, [geoStops, clearAllTimeouts]);

  useEffect(() => {
    if (!sectionRef.current || sorted.length < 2) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasStarted) {
          setHasStarted(true);
        } else if (!entry.isIntersecting) {
          clearAllTimeouts();
          setVisibleArcs([]);
          setActiveIdx(-1);
          setShowCelebration(false);
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(sectionRef.current);

    return () => {
      observer.disconnect();
      clearAllTimeouts();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stopsKey, sorted.length]);

  useEffect(() => {
    if (isReady && hasStarted && !showCelebration) {
      startJourney();
    }
  }, [isReady, hasStarted]);

  useEffect(() => {
    return () => clearAllTimeouts();
  }, [clearAllTimeouts]);

  if (sorted.length < 2) return null;

  return (
    <section ref={sectionRef} className="relative w-full">
      <div className="relative w-full overflow-hidden bg-slate-950" style={{ height: "min(85vh, 700px)" }}>
        <div className="absolute inset-0">
          {active && active.image_url ? (
            <div className="absolute inset-0 transition-opacity duration-700">
              <Image
                key={active.id}
                src={active.image_url}
                alt=""
                fill
                className="object-cover"
                sizes="100vw"
                priority={activeIdx <= 1}
              />
            </div>
          ) : (
            <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-slate-950 to-black" />
          )}
          <div className="absolute inset-0 bg-black/45" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
        </div>

        {showCelebration && (
          <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden>
            {Array.from({ length: 24 }).map((_, i) => (
              <span
                key={i}
                className="journey-confetti absolute block h-2 w-2 rounded-sm"
                style={{
                  left: `${(i * 17) % 100}%`,
                  top: "-5%",
                  backgroundColor: ["#fbbf24", "#2dd4bf", "#f472b6", "#60a5fa", "#a78bfa", "#34d399"][i % 6],
                  animationDuration: `${1.8 + (i % 5) * 0.3}s`,
                  animationDelay: `${(i % 10) * 0.12}s`,
                }}
              />
            ))}
            <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-center">
              <p className="journey-celebrate-pulse rounded-full border border-amber-300/40 bg-amber-400/20 px-6 py-2 text-sm font-semibold tracking-wide text-amber-100 backdrop-blur-sm sm:text-base">
                {t("complete")}
              </p>
            </div>
          </div>
        )}

        <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-3 py-3 sm:px-6 sm:py-4">
          <div className="mb-2 flex w-full max-w-[min(100%,42rem)] shrink-0 flex-col items-start lg:max-w-4xl">
            <p className="w-full text-center text-[10px] uppercase tracking-[0.35em] text-teal-300/90 sm:text-xs">{t("mapLabel")}</p>
            <h2 className="mt-1 w-full text-center text-base font-semibold text-white drop-shadow-lg sm:text-2xl lg:text-3xl">
              {t("title")}
            </h2>

            {active ? (
              <Link
                key={activeIdx}
                href={`/provinces/${provinceSlug(active.province_name)}`}
                className="journey-stop-reveal mt-3 flex max-w-[220px] items-center gap-2 rounded-xl border border-white/25 bg-black/50 p-2 backdrop-blur-md transition hover:border-teal-300/70 hover:bg-black/65 sm:max-w-[240px] sm:p-2.5"
              >
                {active.image_url && (
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-teal-300/70 sm:h-11 sm:w-11">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={active.image_url} alt={active.province_name} className="h-full w-full object-cover" />
                  </div>
                )}
                <div className="min-w-0 text-start">
                  <p className="text-[8px] uppercase tracking-widest text-teal-300 sm:text-[9px]">{t("nowVisiting")}</p>
                  <p className="truncate text-xs font-semibold text-white sm:text-sm">{active.province_name}</p>
                  <p className="text-[8px] text-white/55 sm:text-[9px]">{t("tapDetails")}</p>
                </div>
              </Link>
            ) : (
              <p className="mt-3 max-w-[220px] text-start text-[10px] text-white/50 sm:text-xs">{t("scrollHint")}</p>
            )}
          </div>

          <div className="relative mx-auto w-full shrink-0" style={{ height: "min(50vh, 420px)", width: "100%", maxWidth: "56rem" }}>
            <GlobeInner
              ref={globeRef}
              pointsData={pointsData}
              arcsData={visibleArcs}
              onReady={() => setIsReady(true)}
            />
          </div>

          <div className="mt-2 max-w-lg shrink-0 px-2 text-center sm:mt-3">
            {active ? (
              <div key={activeIdx} className="journey-stop-reveal transition-opacity duration-500">
                <h3 className="text-base font-semibold text-white drop-shadow-md sm:text-xl">{stopTitle(active)}</h3>
                {stopDescription(active) && (
                  <p className="mt-1.5 text-xs leading-relaxed text-white/85 sm:mt-2 sm:text-sm">{stopDescription(active)}</p>
                )}
                <Link
                  href={`/provinces/${provinceSlug(active.province_name)}`}
                  className="mt-3 inline-flex rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition hover:bg-white/20 sm:text-sm"
                >
                  {t("explore", { province: active.province_name })}
                </Link>
              </div>
            ) : null}
          </div>

          <p className="mt-3 text-[10px] text-white/45 sm:text-xs">{t("meta", { count: sorted.length })}</p>
        </div>
      </div>
    </section>
  );
}
