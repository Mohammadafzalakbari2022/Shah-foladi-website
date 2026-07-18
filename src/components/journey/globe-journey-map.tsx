"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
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

const EARTH_TEX = "//unpkg.com/three-globe/example/img/earth-blue-marble.jpg";
const BUMP_TEX = "//unpkg.com/three-globe/example/img/earth-topology.png";
const BG_TEX = "//unpkg.com/three-globe/example/img/night-sky.png";

const FLIGHT_CITIES = [
  { name: "New York", lat: 40.7128, lng: -74.006 },
  { name: "London", lat: 51.5074, lng: -0.1278 },
  { name: "Paris", lat: 48.8566, lng: 2.3522 },
  { name: "Berlin", lat: 52.52, lng: 13.405 },
  { name: "Istanbul", lat: 41.0082, lng: 28.9784 },
  { name: "Dubai", lat: 25.2048, lng: 55.2708 },
  { name: "Delhi", lat: 28.7041, lng: 77.1025 },
  { name: "Tokyo", lat: 35.6762, lng: 139.6503 },
  { name: "Beijing", lat: 39.9042, lng: 116.4074 },
  { name: "Nairobi", lat: -1.2921, lng: 36.8219 },
  { name: "São Paulo", lat: -23.5505, lng: -46.6333 },
  { name: "Sydney", lat: -33.8688, lng: 151.2093 },
];

const KABUL = { lat: 34.5553, lng: 69.2075 };

const FLIGHT_MS = 3000;
const ZOOM_MS = 2000;
const EXPLORE_MS = 15000;
const EXPLORE_ALT = 0.35;

function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function JourneyGlobe({ geoStops, onActiveChange, onDone }: {
  geoStops: Array<Stop & { lat: number; lng: number }>;
  onActiveChange: (i: number) => void;
  onDone: () => void;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const globeRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [GlobeComp, setGlobeComp] = useState<React.ComponentType<any> | null>(null);
  const [isReady, setIsReady] = useState(false);

  const [arcs, setArcs] = useState<Array<{
    startLat: number; startLng: number; endLat: number; endLng: number;
    color: string[]; dashLen: number; dashGap: number;
  }>>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [elements, setElements] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [points, setPoints] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [labels, setLabels] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [paths, setPaths] = useState<any[]>([]);

  const rafRef = useRef(0);
  const phaseRef = useRef<"idle" | "flights" | "zoom" | "explore" | "done">("idle");
  const startRef = useRef(0);
  const activeIdxRef = useRef(-1);
  const lastElementSyncRef = useRef(0);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  const onActiveChangeRef = useRef(onActiveChange);
  onActiveChangeRef.current = onActiveChange;
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    import("react-globe.gl").then((m) =>
      setGlobeComp(() => (m.default ?? m) as React.ComponentType<Record<string, unknown>>),
    ).catch((err) => {
      console.error("[JourneyGlobe] react-globe.gl import failed:", err);
    });
  }, []);

  const onGlobeReady = useCallback(() => {
    setIsReady(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const g = globeRef.current as any;
    if (g) g.pointOfView({ lat: 15, lng: 30, altitude: 2.2 }, 0);
  }, []);

  useEffect(() => {
    if (!isReady || !GlobeComp) return;

    phaseRef.current = "flights";
    startRef.current = performance.now();
    activeIdxRef.current = -1;
    lastElementSyncRef.current = 0;

    FLIGHT_CITIES.forEach((_, i) => {
      const id = setTimeout(() => {
        setArcs((prev) => [
          ...prev,
          {
            startLat: FLIGHT_CITIES[i].lat, startLng: FLIGHT_CITIES[i].lng,
            endLat: KABUL.lat, endLng: KABUL.lng,
            color: ["#2dd4bf", "#fbbf24"], dashLen: 0.4, dashGap: 0.15,
          },
        ]);
        setElements((prev) => [
          ...prev,
          { lat: FLIGHT_CITIES[i].lat, lng: FLIGHT_CITIES[i].lng, type: "plane", idx: i },
        ]);
      }, i * 80);
      timeoutsRef.current.push(id);
    });

    function tick() {
      const now = performance.now();
      const elapsed = now - startRef.current;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const g = globeRef.current as any;
      const phase = phaseRef.current;

      if (phase === "flights") {
        const t = Math.min(elapsed / FLIGHT_MS, 1);

        // Planes move to Kabul — throttle to ~12fps to reduce re-renders
        if (now - lastElementSyncRef.current > 80) {
          lastElementSyncRef.current = now;
          setElements(
            FLIGHT_CITIES.map((c, i) => {
              const delay = i * 0.04;
              const ct = Math.max(0, Math.min(1, (t - delay) / (1 - delay)));
              const e = easeInOut(ct);
              return {
                lat: c.lat + (KABUL.lat - c.lat) * e,
                lng: c.lng + (KABUL.lng - c.lng) * e,
                type: "plane", idx: i,
              };
            }),
          );
        }

        if (g) {
          const camLat = 15 + (KABUL.lat - 15) * easeInOut(Math.min(t * 1.2, 1));
          const camLng = 30 + (KABUL.lng - 30) * easeInOut(Math.min(t * 1.2, 1));
          const alt = 2.2 - 1.0 * easeInOut(Math.min(t * 1.5, 1));
          g.pointOfView({ lat: camLat, lng: camLng, altitude: alt }, 0);
        }

        if (t >= 1) {
          phaseRef.current = "zoom";
          startRef.current = now;
          lastElementSyncRef.current = 0;
          setArcs([]);
          setElements([]);
        }
      } else if (phase === "zoom") {
        const t = Math.min(elapsed / ZOOM_MS, 1);

        if (g) {
          const alt = 1.2 - (1.2 - EXPLORE_ALT) * easeInOut(t);
          g.pointOfView({ lat: KABUL.lat, lng: KABUL.lng, altitude: alt }, 0);
        }

        if (t >= 1) {
          phaseRef.current = "explore";
          startRef.current = now;
          lastElementSyncRef.current = now;

          setPoints(
            geoStops.map((s, i) => ({
              lat: s.lat, lng: s.lng,
              color: i === 0 ? "#22c55e" : i === geoStops.length - 1 ? "#ef4444" : "#fbbf24",
              size: 0.08,
            })),
          );
          setLabels(
            geoStops.map((s) => ({ lat: s.lat, lng: s.lng, text: s.province_name })),
          );
          setPaths(
            geoStops.slice(0, -1).map((s, i) => ({
              startLat: s.lat, startLng: s.lng,
              endLat: geoStops[i + 1].lat, endLng: geoStops[i + 1].lng,
              color: "#2dd4bf",
            })),
          );

          // Van starts at first province — sync immediately
          if (geoStops.length > 0) {
            setElements([{ lat: geoStops[0].lat, lng: geoStops[0].lng, type: "van", angle: 0 }]);
          }
        }
      } else if (phase === "explore") {
        const t = Math.min(elapsed / EXPLORE_MS, 1);

        const totalSeg = geoStops.length - 1;
        const rawIdx = t * totalSeg;
        const segIdx = Math.min(Math.floor(rawIdx), totalSeg - 1);
        const segT = rawIdx - segIdx;

        const from = geoStops[segIdx];
        const to = geoStops[Math.min(segIdx + 1, geoStops.length - 1)];
        const vLat = from.lat + (to.lat - from.lat) * segT;
        const vLng = from.lng + (to.lng - from.lng) * segT;
        const angle = Math.atan2(to.lng - from.lng, to.lat - from.lat);

        // Camera follows van directly via ref — no React re-render
        if (g) {
          g.pointOfView({ lat: vLat, lng: vLng, altitude: EXPLORE_ALT }, 0);
        }

        // Sync van HTML element to state at ~10fps to avoid glitching
        if (now - lastElementSyncRef.current > 100) {
          lastElementSyncRef.current = now;
          setElements([{ lat: vLat, lng: vLng, type: "van", angle }]);
        }

        // Province highlight only when it changes
        if (segIdx !== activeIdxRef.current) {
          activeIdxRef.current = segIdx;
          onActiveChangeRef.current(segIdx);

          setPoints((prev) =>
            prev.map((p, i) => ({
              ...p,
              color: i === segIdx ? "#ffffff" : i === 0 ? "#22c55e" : i === geoStops.length - 1 ? "#ef4444" : "#fbbf24",
              size: i === segIdx ? 0.12 : 0.08,
            })),
          );
        }

        if (t >= 1) {
          phaseRef.current = "done";
          const lastIdx = geoStops.length - 1;
          const last = geoStops[lastIdx];
          if (last) {
            activeIdxRef.current = lastIdx;
            onActiveChangeRef.current(lastIdx);
            setElements([{ lat: last.lat, lng: last.lng, type: "van", angle: 0 }]);
            setPoints((prev) =>
              prev.map((p, i) => ({
                ...p,
                color: i === lastIdx ? "#ffffff" : i === 0 ? "#22c55e" : "#fbbf24",
                size: i === lastIdx ? 0.12 : 0.08,
              })),
            );
            if (g) g.pointOfView({ lat: last.lat, lng: last.lng, altitude: EXPLORE_ALT }, 0);
          }
          const id = setTimeout(() => onDoneRef.current(), 1200);
          timeoutsRef.current.push(id);
        }
      }

      if (phase !== "idle" && phase !== "done") {
        rafRef.current = requestAnimationFrame(tick);
      }
    }

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafRef.current);
      timeoutsRef.current.forEach(clearTimeout);
      timeoutsRef.current = [];
    };
  }, [isReady, GlobeComp, geoStops]);

  if (!GlobeComp) return null;

  return (
    <GlobeComp
      ref={globeRef}
      globeImageUrl={EARTH_TEX}
      bumpImageUrl={BUMP_TEX}
      backgroundImageUrl={BG_TEX}
      showAtmosphere={true}
      atmosphereColor="#2dd4bf"
      atmosphereAltitude={0.15}
      backgroundColor="rgba(0,0,0,0)"
      animateIn={true}
      waitForGlobeReady={true}
      onGlobeReady={onGlobeReady}
      enablePointerInteraction={false}
      arcsData={arcs}
      arcStartLat="startLat"
      arcStartLng="startLng"
      arcEndLat="endLat"
      arcEndLng="endLng"
      arcColor="color"
      arcDashLength="dashLen"
      arcDashGap="dashGap"
      arcDashAnimateTime={2500}
      arcAltitudeAutoScale={0.35}
      arcStroke={0.2}
      arcCurveResolution={64}
      arcsTransitionDuration={300}
      htmlElementsData={elements}
      htmlLat="lat"
      htmlLng="lng"
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      htmlElement={(d: any) => {
        const el = document.createElement("div");
        if (d.type === "van") {
          el.innerHTML = `<svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="4" y="12" width="20" height="12" rx="3" fill="#0ea5e9" stroke="#fff" stroke-width="1"/>
            <rect x="6" y="6" width="12" height="8" rx="2" fill="#7dd3fc" stroke="#fff" stroke-width="0.8"/>
            <circle cx="9" cy="26" r="2.5" fill="#1e293b" stroke="#475569" stroke-width="0.5"/>
            <circle cx="19" cy="26" r="2.5" fill="#1e293b" stroke="#475569" stroke-width="0.5"/>
            <rect x="24" y="14" width="5" height="4" rx="1" fill="#fef08a"/>
          </svg>`;
          el.style.cssText = `filter: drop-shadow(0 0 10px rgba(14,165,233,0.9)); transform: rotate(${d.angle ?? 0}rad);`;
        } else {
          el.innerHTML = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" fill="#fbbf24" stroke="#fff" stroke-width="0.5"/>
          </svg>`;
          el.style.cssText = "filter: drop-shadow(0 0 8px rgba(251,191,36,0.9)); pointer-events: none;";
        }
        return el;
      }}
      pointsData={points}
      pointLat="lat"
      pointLng="lng"
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      pointColor={(d: any) => d.color}
      pointAltitude={0.02}
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      pointRadius={(d: any) => d.size ?? 0.08}
      pointsTransitionDuration={300}
      labelsData={labels}
      labelLat="lat"
      labelLng="lng"
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      labelText={(d: any) => d.text}
      labelSize={0.6}
      labelColor={() => "#ffffff"}
      labelResolution={2}
      labelAltitude={0.025}
      labelIncludeDot={true}
      labelDotRadius={0.03}
      labelsTransitionDuration={0}
      pathsData={paths}
      pathStartLat="startLat"
      pathStartLng="startLng"
      pathEndLat="endLat"
      pathEndLng="endLng"
      pathColor="color"
      pathStroke={0.5}
      pathAltitude={0.015}
      pathDashLength={0.2}
      pathDashGap={0.1}
      pathDashAnimateTime={2000}
      pathsTransitionDuration={0}
    />
  );
}

export function GlobeJourneyMap({ stops }: { stops: Stop[] }) {
  const t = useTranslations("journey");
  const locale = useLocale() as Locale;
  const sectionRef = useRef<HTMLDivElement>(null);

  const [active, setActive] = useState<"idle" | "active" | "done">("idle");
  const [activeIdx, setActiveIdx] = useState(-1);
  const [showCelebration, setShowCelebration] = useState(false);

  const sorted = useMemo(() => [...stops].sort((a, b) => a.sort_order - b.sort_order), [stops]);
  const stopsKey = sorted.map((s) => s.id).join(",");

  const geoStops = useMemo(() => {
    return sorted.map((stop) => {
      const geo = lookupProvince(stop.province_name);
      return { ...stop, lat: geo?.lat ?? KABUL.lat, lng: geo?.lng ?? KABUL.lng };
    });
  }, [sorted]);

  const currentStop = activeIdx >= 0 ? sorted[activeIdx] : null;

  const stopTitle = (stop: Stop) => localizedField(stop, locale, "title") || stop.province_name;
  const stopDescription = (stop: Stop) => localizedField(stop, locale, "description") || null;

  const handleActiveChange = useCallback((i: number) => {
    setActiveIdx(i);
  }, []);

  const handleDone = useCallback(() => {
    setShowCelebration(true);
    setActive("done");
  }, []);

  useEffect(() => {
    if (!sectionRef.current || sorted.length < 2) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActive((prev) => (prev === "idle" ? "active" : prev));
        } else {
          setActive("idle");
          setActiveIdx(-1);
          setShowCelebration(false);
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [stopsKey, sorted.length]);

  if (sorted.length < 2) return null;

  return (
    <section ref={sectionRef} className="relative w-full">
      <div className="relative w-full overflow-hidden bg-slate-950" style={{ height: "min(85vh, 700px)" }}>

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

            {currentStop ? (
              <Link
                key={activeIdx}
                href={`/provinces/${provinceSlug(currentStop.province_name)}`}
                className="journey-stop-reveal mt-3 flex max-w-[220px] items-center gap-2 rounded-xl border border-white/25 bg-black/50 p-2 backdrop-blur-md transition hover:border-teal-300/70 hover:bg-black/65 sm:max-w-[240px] sm:p-2.5"
              >
                {currentStop.image_url && (
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-teal-300/70 sm:h-11 sm:w-11">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={currentStop.image_url} alt={currentStop.province_name} className="h-full w-full object-cover" />
                  </div>
                )}
                <div className="min-w-0 text-start">
                  <p className="text-[8px] uppercase tracking-widest text-teal-300 sm:text-[9px]">{t("nowVisiting")}</p>
                  <p className="truncate text-xs font-semibold text-white sm:text-sm">{currentStop.province_name}</p>
                  <p className="text-[8px] text-white/55 sm:text-[9px]">{t("tapDetails")}</p>
                </div>
              </Link>
            ) : (
              <p className="mt-3 max-w-[220px] text-start text-[10px] text-white/50 sm:text-xs">{t("scrollHint")}</p>
            )}
          </div>

          <div
            className="relative mx-auto w-full shrink-0 max-w-[min(100%,42rem)] lg:max-w-4xl"
            style={{ height: "min(60vh, 480px)", width: "100%" }}
          >
            {(active === "active" || active === "done") && (
              <JourneyGlobe
                key={stopsKey}
                geoStops={geoStops}
                onActiveChange={handleActiveChange}
                onDone={handleDone}
              />
            )}
          </div>

          <div className="mt-2 max-w-lg shrink-0 px-2 text-center sm:mt-3">
            {currentStop && (active === "active" || active === "done") ? (
              <div key={activeIdx} className="journey-stop-reveal transition-opacity duration-500">
                <h3 className="text-base font-semibold text-white drop-shadow-md sm:text-xl">{stopTitle(currentStop)}</h3>
                {stopDescription(currentStop) && (
                  <p className="mt-1.5 text-xs leading-relaxed text-white/85 sm:mt-2 sm:text-sm">{stopDescription(currentStop)}</p>
                )}
                <Link
                  href={`/provinces/${provinceSlug(currentStop.province_name)}`}
                  className="mt-3 inline-flex rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition hover:bg-white/20 sm:text-sm"
                >
                  {t("explore", { province: currentStop.province_name })}
                </Link>
              </div>
            ) : active === "idle" ? (
              <p className="text-xs text-white/60 sm:text-sm">{t("scrollHint")}</p>
            ) : null}
          </div>

          <p className="mt-3 text-[10px] text-white/45 sm:text-xs">{t("meta", { count: sorted.length })}</p>
        </div>
      </div>
    </section>
  );
}
