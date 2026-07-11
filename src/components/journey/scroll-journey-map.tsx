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
    <g ref={busRef}>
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
      <div className="absolute inset-x-0 bottom-[18%] flex justify-center lg:bottom-[22%]">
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
  const [activeIdx, setActiveIdx] = useState(-1);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [orientation, setOrientation] = useState<RoadOrientation>("vertical");

  const sorted = [...stops].sort((a, b) => a.sort_order - b.sort_order);
  const waypoints = layoutRoadWaypoints(sorted, orientation);
  const pathD = buildJourneyPath(waypoints, orientation);
  const scrollVh = journeyScrollHeight(sorted.length, SCROLL_VH_PER_LEG);
  const active = activeIdx >= 0 ? sorted[activeIdx] : null;
  const visited = visitedStopIndices(activeIdx);
  const first = waypoints[0];
  const last = waypoints[waypoints.length - 1];
  const isHorizontal = orientation === "horizontal";
  const isFinish = activeIdx === sorted.length - 1;
  const showCelebration = isFinish && scrollProgress > 0.88;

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

    const path = pathRef.current;
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    gsap.set(busRef.current, { x: 0, y: 0, rotation: 0 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: wrapperRef.current,
        start: "top top",
        end: `+=${scrollVh}vh`,
        scrub: 0.8,
        pin: pinRef.current,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          setScrollProgress(self.progress);
          setActiveIdx(activeStopIndex(self.progress, sorted.length));
        },
      },
    });

    tl.to(path, { strokeDashoffset: 0, ease: "none", duration: 1 }, 0);
    tl.to(
      busRef.current,
      {
        motionPath: { path, align: path, alignOrigin: [0.5, 0.5], autoRotate: true },
        ease: "none",
        duration: 1,
      },
      0,
    );

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("resize", refresh);

    return () => {
      window.removeEventListener("resize", refresh);
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [sorted, scrollVh, orientation, pathD]);

  if (sorted.length < 2 || !pathD) return null;

  return (
    <section ref={wrapperRef} className="relative w-full" style={{ height: `${scrollVh + 100}vh` }}>
      <div ref={pinRef} className="relative min-h-screen w-full overflow-hidden bg-slate-950">
        {/* Large province image behind the road */}
        <div className="absolute inset-0">
          {sorted.map((stop, i) =>
            stop.image_url ? (
              <div
                key={stop.id}
                className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
                  activeIdx === i ? "opacity-100" : "opacity-0"
                }`}
                aria-hidden={activeIdx !== i}
              >
                <Image src={stop.image_url} alt="" fill className="object-cover" sizes="100vw" priority={i === 0} />
              </div>
            ) : null,
          )}
          {activeIdx < 0 && <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-slate-950 to-black" />}
          <div className="absolute inset-0 bg-black/50" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/50" />
        </div>

        <FinishCelebration show={showCelebration} />

        <div className="relative z-10 flex h-full min-h-screen w-full flex-col items-center justify-center px-3 py-6 sm:px-6 sm:py-10">
          <p className="mb-1 text-[10px] uppercase tracking-[0.35em] text-teal-300/90 sm:text-xs">
            {isHorizontal ? "Scroll to travel the route" : "Scroll to travel the route"}
          </p>
          <h2 className="mb-4 text-center text-xl font-semibold text-white drop-shadow-lg sm:mb-6 sm:text-3xl lg:text-4xl">
            Your journey across Afghanistan
          </h2>

          {/* Road map — no chart frame, floats over background image */}
          <div
            className={`relative w-full ${
              isHorizontal
                ? "max-h-[42vh] min-h-[200px] max-w-6xl lg:min-h-[300px]"
                : "max-h-[55vh] min-h-[280px] max-w-lg sm:max-w-xl"
            }`}
          >
            <svg viewBox={roadViewBox(orientation)} className="h-full w-full drop-shadow-2xl" preserveAspectRatio="xMidYMid meet">
              <defs>
                <linearGradient id="roadGrad" x1="0%" y1="0%" x2={isHorizontal ? "100%" : "0%"} y2={isHorizontal ? "0%" : "100%"}>
                  <stop offset="0%" stopColor="#475569" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#1e293b" stopOpacity="0.95" />
                </linearGradient>
                <filter id="roadGlow">
                  <feGaussianBlur stdDeviation="0.8" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <filter id="stopGlow">
                  <feGaussianBlur stdDeviation="0.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <path d={pathD} fill="none" stroke="url(#roadGrad)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
              <path d={pathD} fill="none" stroke="#94a3b8" strokeWidth="8.5" strokeLinecap="round" opacity="0.2" />
              <path d={pathD} fill="none" stroke="#fde68a" strokeWidth="0.4" strokeLinecap="round" strokeDasharray="1.5 2" opacity="0.8" />
              <path
                ref={pathRef}
                d={pathD}
                fill="none"
                stroke="#2dd4bf"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#roadGlow)"
              />

              {first && (
                <g>
                  {isHorizontal ? (
                    <>
                      <circle cx={first.x - 4} cy={first.y} r="2.5" fill="#22c55e" stroke="#fff" strokeWidth="0.5" />
                      <text x={first.x - 4} y={first.y - 4} textAnchor="middle" fontSize="2.4" fill="#bbf7d0" fontWeight="bold">
                        START
                      </text>
                    </>
                  ) : (
                    <>
                      <circle cx={first.x} cy={first.y - 4.5} r="2.5" fill="#22c55e" stroke="#fff" strokeWidth="0.5" />
                      <text x={first.x} y={first.y - 7.5} textAnchor="middle" fontSize="2.4" fill="#bbf7d0" fontWeight="bold">
                        START
                      </text>
                    </>
                  )}
                </g>
              )}

              {last && (
                <g>
                  {showCelebration && (
                    <>
                      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
                        <line
                          key={angle}
                          x1={last.x}
                          y1={last.y}
                          x2={last.x + 5 * Math.cos((angle * Math.PI) / 180)}
                          y2={last.y + 5 * Math.sin((angle * Math.PI) / 180)}
                          stroke="#fbbf24"
                          strokeWidth="0.4"
                          opacity="0.9"
                        >
                          <animate attributeName="opacity" values="0.3;1;0.3" dur="1.2s" repeatCount="indefinite" />
                        </line>
                      ))}
                    </>
                  )}
                  {isHorizontal ? (
                    <>
                      <circle cx={last.x + 4} cy={last.y} r="3" fill="#ef4444" stroke="#fff" strokeWidth="0.5" filter="url(#stopGlow)" />
                      <text x={last.x + 4} y={last.y + 5.5} textAnchor="middle" fontSize="2.4" fill="#fecaca" fontWeight="bold">
                        FINISH
                      </text>
                    </>
                  ) : (
                    <>
                      <circle cx={last.x} cy={last.y + 4.5} r="3" fill="#ef4444" stroke="#fff" strokeWidth="0.5" filter="url(#stopGlow)" />
                      <text x={last.x} y={last.y + 8.5} textAnchor="middle" fontSize="2.4" fill="#fecaca" fontWeight="bold">
                        FINISH
                      </text>
                    </>
                  )}
                </g>
              )}

              {/* Visited stops — subtle modern markers only */}
              {visited.map((i) => {
                const wp = waypoints[i];
                if (!wp) return null;
                return (
                  <g key={`visited-${sorted[i].id}`}>
                    <circle cx={wp.x} cy={wp.y} r="1.8" fill="#0f766e" stroke="#5eead4" strokeWidth="0.35" opacity="0.7" />
                    <circle cx={wp.x} cy={wp.y} r="0.6" fill="#99f6e4" opacity="0.9" />
                  </g>
                );
              })}

              <ModernBus busRef={busRef} />
            </svg>

            {/* Revealed stops: name + tiny image only when bus arrives */}
            {activeIdx >= 0 &&
              (() => {
                const wp = waypoints[activeIdx];
                const stop = sorted[activeIdx];
                if (!wp || !stop) return null;
                const pos = waypointToPercent(wp, orientation);

                return (
                  <div
                    className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
                    style={{ left: pos.left, top: pos.top }}
                  >
                    <div
                      className={`journey-stop-reveal flex items-center gap-2 ${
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
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl border-2 border-teal-300/90 shadow-xl shadow-teal-500/40 ring-2 ring-white/20 sm:h-16 sm:w-16">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={stop.image_url} alt={stop.province_name} className="h-full w-full object-cover" />
                        </div>
                      )}
                      <div className="rounded-2xl border border-white/25 bg-black/65 px-3 py-2 backdrop-blur-md sm:px-4">
                        <p className="text-[10px] uppercase tracking-widest text-teal-300 sm:text-xs">Now visiting</p>
                        <p className="whitespace-nowrap text-sm font-semibold text-white sm:text-base">{stop.province_name}</p>
                      </div>
                    </div>
                  </div>
                );
              })()}
          </div>

          {/* Active destination details — below map, not a side card */}
          <div className="mt-5 max-w-xl px-2 text-center sm:mt-8">
            {active ? (
              <div key={active.id} className="journey-stop-reveal">
                <h3 className="text-lg font-semibold text-white drop-shadow-md sm:text-2xl">{active.title_en}</h3>
                {active.description_en && (
                  <p className="mt-2 text-sm leading-relaxed text-white/85 sm:text-base">{active.description_en}</p>
                )}
              </div>
            ) : (
              <p className="text-sm text-white/60">Scroll down to begin your journey…</p>
            )}
          </div>

          <p className="mt-4 text-xs text-white/50 sm:text-sm">
            {sorted.length} provinces · destinations appear as you arrive
          </p>
        </div>
      </div>
    </section>
  );
}
