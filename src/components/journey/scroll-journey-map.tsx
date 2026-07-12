"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { useLocale, useTranslations } from "next-intl";
import { FastForward } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { localizedField } from "@/lib/content";
import {
  activeStopIndex,
  buildJourneyPath,
  journeyScrollHeight,
  layoutGeographicWaypoints,
  roadViewBox,
  SCROLL_VH_PER_LEG,
  stopProgressThresholds,
  visitedStopIndices,
} from "@/lib/journey/build-path";
import { pathTangentAngle, pointOnPath, rotationFromMovement } from "@/lib/journey/path-follow";
import { AFGHANISTAN_OUTLINE_PATH, mapContainerAspect } from "@/lib/journey/afghanistan-outline";
import { provinceSlug } from "@/lib/journey/province-geo";

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin, ScrollToPlugin);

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

function ModernBus({ busRef }: { busRef: RefObject<SVGGElement | null> }) {
  return (
    <g ref={busRef} style={{ willChange: "transform" }}>
      <ellipse cx="0" cy="2.4" rx="3.6" ry="0.9" fill="#000" opacity="0.25" />
      <rect x="-3.4" y="-2.2" width="6.8" height="4" rx="1" fill="#0ea5e9" stroke="#fff" strokeWidth="0.3" />
      <rect x="-3" y="-1.8" width="6" height="1.5" rx="0.4" fill="#e0f2fe" opacity="0.95" />
      <rect x="-3" y="-0.1" width="6" height="1" rx="0.2" fill="#7dd3fc" opacity="0.85" />
      <rect x="-3.4" y="0.9" width="6.8" height="0.45" fill="#fbbf24" />
      <circle cx="-2" cy="2.1" r="0.75" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.25" />
      <circle cx="-2" cy="2.1" r="0.35" fill="#64748b" />
      <circle cx="2" cy="2.1" r="0.75" fill="#0f172a" stroke="#cbd5e1" strokeWidth="0.25" />
      <circle cx="2" cy="2.1" r="0.35" fill="#64748b" />
      <rect x="2.2" y="-0.5" width="0.5" height="0.6" rx="0.1" fill="#fef08a" />
    </g>
  );
}

function FinishCelebration({ show, message }: { show: boolean; message: string }) {
  if (!show) return null;
  const colors = ["#fbbf24", "#2dd4bf", "#f472b6", "#60a5fa", "#a78bfa", "#34d399"];

  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden>
      {Array.from({ length: 40 }).map((_, i) => (
        <span
          key={i}
          className="journey-confetti absolute block h-2 w-2 rounded-sm"
          style={{
            left: `${(i * 17) % 100}%`,
            top: "-5%",
            backgroundColor: colors[i % colors.length],
            animationDuration: `${1.8 + (i % 5) * 0.3}s`,
            animationDelay: `${(i % 10) * 0.12}s`,
          }}
        />
      ))}
      <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-center">
        <p className="journey-celebrate-pulse rounded-full border border-amber-300/40 bg-amber-400/20 px-6 py-2 text-sm font-semibold tracking-wide text-amber-100 backdrop-blur-sm sm:text-base">
          {message}
        </p>
      </div>
    </div>
  );
}

export function ScrollJourneyMap({ stops }: { stops: Stop[] }) {
  const t = useTranslations("journey");
  const locale = useLocale() as Locale;
  const wrapperRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const busRef = useRef<SVGGElement>(null);
  const activeIdxRef = useRef(-1);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const [activeIdx, setActiveIdx] = useState(-1);
  const [showCelebration, setShowCelebration] = useState(false);
  const finishingRef = useRef(false);

  const stopTitle = (stop: Stop) => localizedField(stop, locale, "title");
  const stopDescription = (stop: Stop) => localizedField(stop, locale, "description") || null;

  const sorted = useMemo(() => [...stops].sort((a, b) => a.sort_order - b.sort_order), [stops]);
  const stopsKey = sorted.map((s) => s.id).join(",");

  const { waypoints, bounds } = useMemo(() => layoutGeographicWaypoints(sorted), [sorted]);
  const pathD = useMemo(() => buildJourneyPath(waypoints), [waypoints]);
  const scrollVh = useMemo(() => journeyScrollHeight(waypoints, SCROLL_VH_PER_LEG), [waypoints]);
  const thresholds = useMemo(() => stopProgressThresholds(waypoints), [waypoints]);
  const viewBox = roadViewBox(bounds);
  const mapAspect = mapContainerAspect();

  const active = activeIdx >= 0 ? sorted[activeIdx] : null;
  const visited = visitedStopIndices(activeIdx);
  const first = waypoints[0];
  const last = waypoints[waypoints.length - 1];

  const finishJourney = () => {
    const st = timelineRef.current?.scrollTrigger;
    if (!st || finishingRef.current) return;
    finishingRef.current = true;

    gsap.to(window, {
      duration: 1.1,
      scrollTo: { y: st.end, autoKill: true },
      ease: "power2.inOut",
      onUpdate: () => ScrollTrigger.update(),
      onComplete: () => {
        activeIdxRef.current = sorted.length - 1;
        setActiveIdx(sorted.length - 1);
        setShowCelebration(true);
        finishingRef.current = false;
      },
    });
  };

  useEffect(() => {
    if (!wrapperRef.current || !pinRef.current || !pathRef.current || !busRef.current || sorted.length < 2) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const path = pathRef.current;
    const bus = busRef.current;
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });

    const startPt = pointOnPath(path, 0);
    const motion = { progress: 0, rotation: pathTangentAngle(path, 0) };
    let prevPt = startPt;

    gsap.set(bus, {
      motionPath: {
        path,
        align: path,
        alignOrigin: [0.5, 0.5],
        autoRotate: false,
        start: 0,
        end: 0,
      },
      rotation: motion.rotation,
      transformOrigin: "50% 50%",
    });

    const placeBus = (progress: number) => {
      const pt = pointOnPath(path, progress);
      motion.rotation = rotationFromMovement(motion.rotation, pt.x - prevPt.x, pt.y - prevPt.y);
      prevPt = pt;

      gsap.set(bus, {
        motionPath: {
          path,
          align: path,
          alignOrigin: [0.5, 0.5],
          autoRotate: false,
          start: progress,
          end: progress,
        },
        rotation: motion.rotation,
        transformOrigin: "50% 50%",
      });
    };

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: wrapperRef.current,
        start: "top top",
        end: `+=${scrollVh}vh`,
        scrub: 0.65,
        pin: pinRef.current,
        pinSpacing: true,
        anticipatePin: 1,
        onUpdate: (self) => {
          const nextIdx = activeStopIndex(self.progress, sorted.length, thresholds);
          const atFinish = nextIdx === sorted.length - 1 && self.progress > 0.92;

          if (nextIdx !== activeIdxRef.current) {
            activeIdxRef.current = nextIdx;
            setActiveIdx(nextIdx);
          }
          setShowCelebration(atFinish);
        },
      },
    });

    tl.to(path, { strokeDashoffset: 0, ease: "none", duration: 1 }, 0);
    tl.to(
      motion,
      {
        progress: 1,
        ease: "none",
        duration: 1,
        onUpdate: () => placeBus(motion.progress),
      },
      0,
    );

    timelineRef.current = tl;

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      tl.scrollTrigger?.kill();
      tl.kill();
      timelineRef.current = null;
    };
  }, [stopsKey, scrollVh, pathD, sorted.length, thresholds]);

  if (sorted.length < 2 || !pathD) return null;

  return (
    <section ref={wrapperRef} className="relative w-full">
      <div ref={pinRef} className="relative h-screen w-full overflow-hidden bg-slate-950">
        <button
          type="button"
          onClick={finishJourney}
          className="absolute end-2 top-[58%] z-40 -translate-y-1/2 flex flex-col items-center gap-0.5 rounded-lg border border-white/20 bg-black/45 px-1.5 py-1.5 backdrop-blur-sm transition hover:bg-black/65 sm:end-3"
          aria-label={`${t("finishJourney")} ${t("finishJourneySub")}`}
        >
          <FastForward className="h-2.5 w-2.5 text-white/90" />
          <span className="flex flex-col items-center leading-[1.05] text-[8px] font-medium text-white/90 sm:text-[9px]">
            <span>{t("finishJourney")}</span>
            <span>{t("finishJourneySub")}</span>
          </span>
        </button>
        <div className="absolute inset-0">
          {sorted.map((stop, i) =>
            stop.image_url ? (
              <div
                key={stop.id}
                className="absolute inset-0 transition-opacity duration-[900ms] ease-in-out"
                style={{ opacity: activeIdx === i ? 1 : 0 }}
                aria-hidden={activeIdx !== i}
              >
                <Image src={stop.image_url} alt="" fill className="object-cover" sizes="100vw" priority={i <= 1} />
              </div>
            ) : null,
          )}
          {activeIdx < 0 && <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-slate-950 to-black" />}
          <div className="absolute inset-0 bg-black/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/40" />
        </div>

        <FinishCelebration show={showCelebration} message={t("complete")} />

        <div className="relative z-10 flex h-screen w-full flex-col items-center justify-center px-3 py-3 sm:px-6 sm:py-4">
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

          <div
            className="relative mx-auto w-full shrink-0 max-w-[min(100%,42rem)] lg:max-w-4xl"
            style={{
              aspectRatio: mapAspect,
              maxHeight: "min(58vh, 560px)",
              width: "100%",
            }}
          >
            <svg viewBox={viewBox} className="h-full w-full drop-shadow-2xl" preserveAspectRatio="xMidYMid meet">
              <defs>
                <linearGradient id="roadGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#475569" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#1e293b" stopOpacity="0.95" />
                </linearGradient>
                <linearGradient id="landGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#1e3a2f" />
                  <stop offset="50%" stopColor="#14532d" />
                  <stop offset="100%" stopColor="#134e4a" />
                </linearGradient>
                <filter id="roadGlow">
                  <feGaussianBlur stdDeviation="0.6" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Afghanistan country silhouette */}
              <path
                d={AFGHANISTAN_OUTLINE_PATH}
                fill="url(#landGrad)"
                fillOpacity="0.55"
                stroke="#5eead4"
                strokeWidth="0.55"
                strokeLinejoin="round"
              />
              <path
                d={AFGHANISTAN_OUTLINE_PATH}
                fill="none"
                stroke="#94a3b8"
                strokeWidth="0.25"
                strokeOpacity="0.5"
              />

              {/* Province stop markers */}
              {waypoints.map((wp, i) => (
                <g key={`stop-${sorted[i].id}`} className={activeIdx === i ? "journey-stop-reveal" : undefined}>
                  <circle
                    cx={wp.x}
                    cy={wp.y}
                    r={activeIdx === i ? 1.8 : visited.includes(i) ? 1.2 : 0.9}
                    fill={activeIdx === i ? "#fbbf24" : visited.includes(i) ? "#0f766e" : "#64748b"}
                    stroke={activeIdx === i ? "#fff" : "#cbd5e1"}
                    strokeWidth="0.25"
                    opacity={activeIdx === i ? 1 : visited.includes(i) ? 0.85 : 0.55}
                  />
                </g>
              ))}

              <path d={pathD} fill="none" stroke="url(#roadGrad)" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
              <path d={pathD} fill="none" stroke="#fde68a" strokeWidth="0.25" strokeLinecap="round" strokeDasharray="1.2 1.8" opacity="0.7" />
              <path
                ref={pathRef}
                d={pathD}
                fill="none"
                stroke="#2dd4bf"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#roadGlow)"
              />

              {first && (
                <g>
                  <circle cx={first.x} cy={first.y} r="2" fill="#22c55e" stroke="#fff" strokeWidth="0.4" />
                  <text x={first.x} y={first.y - 3.5} textAnchor="middle" fontSize="2.2" fill="#bbf7d0" fontWeight="bold">
                    {t("start")}
                  </text>
                </g>
              )}

              {last && (
                <g>
                  {showCelebration &&
                    [0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
                      <line
                        key={angle}
                        x1={last.x}
                        y1={last.y}
                        x2={last.x + 4 * Math.cos((angle * Math.PI) / 180)}
                        y2={last.y + 4 * Math.sin((angle * Math.PI) / 180)}
                        stroke="#fbbf24"
                        strokeWidth="0.35"
                        opacity="0.85"
                      />
                    ))}
                  <circle cx={last.x} cy={last.y} r="2.4" fill="#ef4444" stroke="#fff" strokeWidth="0.45" />
                  <text x={last.x} y={last.y + 5} textAnchor="middle" fontSize="2.2" fill="#fecaca" fontWeight="bold">
                    {t("finish")}
                  </text>
                </g>
              )}

              <ModernBus busRef={busRef} />
            </svg>
          </div>

          <div className="mt-3 max-w-lg shrink-0 px-2 text-center sm:mt-4">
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
