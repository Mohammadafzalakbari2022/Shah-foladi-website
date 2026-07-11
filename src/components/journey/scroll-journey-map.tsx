"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import Image from "next/image";
import {
  activeStopIndex,
  buildJourneyPath,
  journeyScrollHeight,
  journeySectionHeight,
  layoutRoadWaypoints,
  roadViewBox,
  SCROLL_VH_PER_LEG,
  visitedStopIndices,
  waypointToPercent,
  type RoadOrientation,
} from "@/lib/journey/build-path";

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

const DESKTOP_MQ = "(min-width: 1024px)";

type Stop = {
  id: string;
  province_name: string;
  title_en: string;
  description_en: string | null;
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

function FinishCelebration({ show }: { show: boolean }) {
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
          Journey complete — welcome to Afghanistan!
        </p>
      </div>
    </div>
  );
}

export function ScrollJourneyMap({ stops }: { stops: Stop[] }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const busRef = useRef<SVGGElement>(null);
  const activeIdxRef = useRef(-1);
  const progressRef = useRef(0);
  const stopsKeyRef = useRef("");

  const [activeIdx, setActiveIdx] = useState(-1);
  const [showCelebration, setShowCelebration] = useState(false);
  const [orientation, setOrientation] = useState<RoadOrientation>("vertical");

  const sorted = [...stops].sort((a, b) => a.sort_order - b.sort_order);
  const stopsKey = sorted.map((s) => s.id).join(",");
  const waypoints = layoutRoadWaypoints(sorted, orientation);
  const pathD = buildJourneyPath(waypoints, orientation);
  const scrollVh = journeyScrollHeight(sorted.length, SCROLL_VH_PER_LEG);
  const sectionVh = journeySectionHeight(sorted.length, SCROLL_VH_PER_LEG);
  const active = activeIdx >= 0 ? sorted[activeIdx] : null;
  const visited = visitedStopIndices(activeIdx);
  const first = waypoints[0];
  const last = waypoints[waypoints.length - 1];
  const isHorizontal = orientation === "horizontal";

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_MQ);
    const update = () => setOrientation(mq.matches ? "horizontal" : "vertical");
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!wrapperRef.current || !pinRef.current || !pathRef.current || !busRef.current || sorted.length < 2) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    stopsKeyRef.current = stopsKey;

    const path = pathRef.current;
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    gsap.set(busRef.current, { x: 0, y: 0, rotation: 0, transformOrigin: "50% 50%" });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: wrapperRef.current,
        start: "top top",
        end: `+=${scrollVh}vh`,
        scrub: true,
        pin: pinRef.current,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          progressRef.current = self.progress;
          const nextIdx = activeStopIndex(self.progress, sorted.length);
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
      busRef.current,
      {
        motionPath: {
          path,
          align: path,
          alignOrigin: [0.5, 0.5],
          autoRotate: true,
          start: 0,
          end: 1,
        },
        ease: "none",
        duration: 1,
      },
      0,
    );

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [stopsKey, scrollVh, orientation, pathD, sorted.length]);

  if (sorted.length < 2 || !pathD) return null;

  return (
    <section ref={wrapperRef} className="relative w-full" style={{ height: `${sectionVh}vh` }}>
      <div ref={pinRef} className="relative h-screen w-full overflow-hidden bg-slate-950">
        {/* Province background — behind road, stable crossfade */}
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

        <FinishCelebration show={showCelebration} />

        {/* Centered content — road in middle of viewport */}
        <div className="relative z-10 flex h-screen w-full flex-col items-center justify-center px-4 py-4 sm:px-6">
          <div className="mb-3 text-center sm:mb-4">
            <p className="text-[10px] uppercase tracking-[0.35em] text-teal-300/90 sm:text-xs">Scroll the route</p>
            <h2 className="mt-1 text-lg font-semibold text-white drop-shadow-lg sm:text-2xl lg:text-3xl">
              Your journey across Afghanistan
            </h2>
          </div>

          <div
            className={`relative mx-auto w-full shrink-0 ${
              isHorizontal ? "aspect-[2.2/1] max-h-[34vh] max-w-5xl lg:max-h-[40vh]" : "aspect-[3/4] max-h-[48vh] w-full max-w-xs sm:max-w-sm"
            }`}
          >
            <svg viewBox={roadViewBox()} className="h-full w-full" preserveAspectRatio="xMidYMid meet">
              <defs>
                <linearGradient id="roadGrad" x1="0%" y1="0%" x2={isHorizontal ? "100%" : "0%"} y2={isHorizontal ? "0%" : "100%"}>
                  <stop offset="0%" stopColor="#475569" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#1e293b" stopOpacity="0.95" />
                </linearGradient>
                <filter id="roadGlow">
                  <feGaussianBlur stdDeviation="0.6" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <filter id="stopGlow">
                  <feGaussianBlur stdDeviation="0.4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <path d={pathD} fill="none" stroke="url(#roadGrad)" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d={pathD} fill="none" stroke="#fde68a" strokeWidth="0.35" strokeLinecap="round" strokeDasharray="1.5 2" opacity="0.75" />
              <path
                ref={pathRef}
                d={pathD}
                fill="none"
                stroke="#2dd4bf"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#roadGlow)"
              />

              {first && (
                <g>
                  <circle
                    cx={isHorizontal ? first.x - 3 : first.x}
                    cy={isHorizontal ? first.y : first.y - 3}
                    r="2"
                    fill="#22c55e"
                    stroke="#fff"
                    strokeWidth="0.4"
                  />
                  <text
                    x={isHorizontal ? first.x - 3 : first.x}
                    y={isHorizontal ? first.y - 3.5 : first.y - 5.5}
                    textAnchor="middle"
                    fontSize="2.2"
                    fill="#bbf7d0"
                    fontWeight="bold"
                  >
                    START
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
                  <circle cx={last.x} cy={last.y} r="2.4" fill="#ef4444" stroke="#fff" strokeWidth="0.45" filter="url(#stopGlow)" />
                  <text x={last.x} y={last.y + (isHorizontal ? 5 : 5.5)} textAnchor="middle" fontSize="2.2" fill="#fecaca" fontWeight="bold">
                    FINISH
                  </text>
                </g>
              )}

              {visited.map((i) => {
                const wp = waypoints[i];
                if (!wp) return null;
                return (
                  <g key={`visited-${sorted[i].id}`}>
                    <circle cx={wp.x} cy={wp.y} r="1.5" fill="#0f766e" stroke="#5eead4" strokeWidth="0.3" opacity="0.75" />
                  </g>
                );
              })}

              <ModernBus busRef={busRef} />
            </svg>

            {activeIdx >= 0 &&
              (() => {
                const wp = waypoints[activeIdx];
                const stop = sorted[activeIdx];
                if (!wp || !stop) return null;
                const pos = waypointToPercent(wp);

                return (
                  <div
                    className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-500"
                    style={{ left: pos.left, top: pos.top }}
                  >
                    <div
                      className={`flex items-center gap-2 ${
                        isHorizontal
                          ? wp.y >= 50
                            ? "flex-col-reverse"
                            : "flex-col"
                          : wp.x >= 50
                            ? "flex-row"
                            : "flex-row-reverse"
                      }`}
                    >
                      {stop.image_url && (
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border-2 border-teal-300/90 shadow-lg sm:h-14 sm:w-14">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={stop.image_url} alt={stop.province_name} className="h-full w-full object-cover" />
                        </div>
                      )}
                      <div className="rounded-xl border border-white/25 bg-black/70 px-2.5 py-1.5 backdrop-blur-md sm:px-3">
                        <p className="text-[9px] uppercase tracking-widest text-teal-300 sm:text-[10px]">Now visiting</p>
                        <p className="whitespace-nowrap text-xs font-semibold text-white sm:text-sm">{stop.province_name}</p>
                      </div>
                    </div>
                  </div>
                );
              })()}
          </div>

          <div className="mt-4 max-w-lg px-2 text-center sm:mt-5">
            {active ? (
              <div className="transition-opacity duration-500">
                <h3 className="text-base font-semibold text-white drop-shadow-md sm:text-xl">{active.title_en}</h3>
                {active.description_en && (
                  <p className="mt-1.5 text-xs leading-relaxed text-white/85 sm:mt-2 sm:text-sm">{active.description_en}</p>
                )}
              </div>
            ) : (
              <p className="text-xs text-white/60 sm:text-sm">Scroll to begin your journey…</p>
            )}
          </div>

          <p className="mt-3 text-[10px] text-white/45 sm:text-xs">
            {sorted.length} provinces · {SCROLL_VH_PER_LEG}vh per leg · sorted by admin order
          </p>
        </div>
      </div>
    </section>
  );
}
