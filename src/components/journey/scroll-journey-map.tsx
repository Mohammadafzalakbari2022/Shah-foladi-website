"use client";

import { useEffect, useRef, useState } from "react";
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

export function ScrollJourneyMap({ stops }: { stops: Stop[] }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const carRef = useRef<SVGGElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [orientation, setOrientation] = useState<RoadOrientation>("vertical");

  const sorted = [...stops].sort((a, b) => a.sort_order - b.sort_order);
  const waypoints = layoutRoadWaypoints(sorted, orientation);
  const pathD = buildJourneyPath(waypoints, orientation);
  const scrollVh = journeyScrollHeight(sorted.length, SCROLL_VH_PER_LEG);
  const active = sorted[activeIdx] ?? sorted[0];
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
    if (!wrapperRef.current || !pinRef.current || !pathRef.current || !carRef.current || sorted.length < 2) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const path = pathRef.current;
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    gsap.set(carRef.current, { x: 0, y: 0, rotation: 0 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: wrapperRef.current,
        start: "top top",
        end: `+=${scrollVh}vh`,
        scrub: 0.8,
        pin: pinRef.current,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => setActiveIdx(activeStopIndex(self.progress, sorted.length)),
      },
    });

    tl.to(path, { strokeDashoffset: 0, ease: "none", duration: 1 }, 0);
    tl.to(
      carRef.current,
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

  const frame = isHorizontal
    ? { x: 4, y: 10, w: 92, h: 40 }
    : { x: 4, y: 4, w: 52, h: 92 };

  return (
    <section ref={wrapperRef} className="relative w-full" style={{ height: `${scrollVh + 100}vh` }}>
      <div ref={pinRef} className="relative min-h-screen w-full overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
        <div className="absolute inset-0">
          {sorted.map((stop, i) =>
            stop.image_url ? (
              <div
                key={stop.id}
                className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                  activeIdx === i ? "opacity-100" : "opacity-0"
                }`}
                aria-hidden={activeIdx !== i}
              >
                <Image src={stop.image_url} alt="" fill className="object-cover" sizes="100vw" priority={i === 0} />
              </div>
            ) : null,
          )}
          <div className="absolute inset-0 bg-slate-950/65" />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/90 via-slate-950/55 to-slate-950/85 lg:bg-gradient-to-r lg:from-slate-950/90 lg:via-slate-950/50 lg:to-slate-950/80" />
        </div>

        {/* Mobile-first: road stacked above province card; desktop: road left, card right */}
        <div className="relative z-10 flex h-full min-h-screen w-full flex-col lg:min-h-0 lg:flex-row lg:items-center">
          <div className="flex flex-1 flex-col items-center justify-center px-3 py-5 sm:px-4 sm:py-6 lg:min-h-0 lg:px-8 lg:py-8">
            <p className="mb-1 text-[10px] uppercase tracking-[0.35em] text-teal-300/80 sm:text-xs">
              {isHorizontal ? "Scroll to drive east" : "Scroll to drive south"}
            </p>
            <h2 className="mb-3 text-center text-xl font-semibold text-white sm:mb-4 sm:text-3xl lg:text-4xl">
              Your journey across Afghanistan
            </h2>

            <div
              className={`relative mx-auto w-full flex-1 ${
                isHorizontal
                  ? "max-h-[38vh] min-h-[180px] max-w-5xl lg:max-h-none lg:min-h-[280px]"
                  : "max-h-[50vh] min-h-[240px] max-w-sm sm:max-w-md"
              }`}
            >
              <svg viewBox={roadViewBox(orientation)} className="h-full w-full" preserveAspectRatio="xMidYMid meet">
                <defs>
                  <linearGradient
                    id="roadGrad"
                    x1={isHorizontal ? "0%" : "0%"}
                    y1={isHorizontal ? "0%" : "0%"}
                    x2={isHorizontal ? "100%" : "0%"}
                    y2={isHorizontal ? "0%" : "100%"}
                  >
                    <stop offset="0%" stopColor="#334155" />
                    <stop offset="100%" stopColor="#1e293b" />
                  </linearGradient>
                  <filter id="roadGlow">
                    <feGaussianBlur stdDeviation="0.6" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                <rect
                  x={frame.x}
                  y={frame.y}
                  width={frame.w}
                  height={frame.h}
                  rx="3"
                  fill="#0f172a"
                  stroke="#334155"
                  strokeWidth="0.5"
                  opacity="0.9"
                />

                <path d={pathD} fill="none" stroke="url(#roadGrad)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" opacity="0.95" />
                <path d={pathD} fill="none" stroke="#64748b" strokeWidth="7.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.35" />
                <path
                  d={pathD}
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth="0.35"
                  strokeLinecap="round"
                  strokeDasharray="1.2 1.8"
                  opacity="0.7"
                />
                <path
                  ref={pathRef}
                  d={pathD}
                  fill="none"
                  stroke="#2dd4bf"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter="url(#roadGlow)"
                  opacity="0.95"
                />

                {first && (
                  <g>
                    {isHorizontal ? (
                      <>
                        <circle cx={first.x - 3.5} cy={first.y} r="2.2" fill="#22c55e" stroke="#fff" strokeWidth="0.4" />
                        <text x={first.x - 3.5} y={first.y - 3.5} textAnchor="middle" fontSize="2.2" fill="#86efac" fontWeight="bold">
                          START
                        </text>
                      </>
                    ) : (
                      <>
                        <circle cx={first.x} cy={first.y - 4} r="2.2" fill="#22c55e" stroke="#fff" strokeWidth="0.4" />
                        <text x={first.x} y={first.y - 6.5} textAnchor="middle" fontSize="2.2" fill="#86efac" fontWeight="bold">
                          START
                        </text>
                      </>
                    )}
                  </g>
                )}

                {last && (
                  <g>
                    {isHorizontal ? (
                      <>
                        <rect x={last.x + 1.5} y={last.y - 1.5} width="3" height="3" fill="#ef4444" stroke="#fff" strokeWidth="0.3" rx="0.3" />
                        <line x1={last.x + 1.5} y1={last.y - 1.5} x2={last.x + 3} y2={last.y - 1.5} stroke="#ef4444" strokeWidth="0.5" />
                        <text x={last.x + 3} y={last.y + 4} textAnchor="middle" fontSize="2.2" fill="#fca5a5" fontWeight="bold">
                          FINISH
                        </text>
                      </>
                    ) : (
                      <>
                        <rect x={last.x - 2} y={last.y + 2.5} width="4" height="3" fill="#ef4444" stroke="#fff" strokeWidth="0.3" rx="0.3" />
                        <line x1={last.x} y1={last.y + 2.5} x2={last.x} y2={last.y + 1} stroke="#ef4444" strokeWidth="0.5" />
                        <text x={last.x} y={last.y + 7.5} textAnchor="middle" fontSize="2.2" fill="#fca5a5" fontWeight="bold">
                          FINISH
                        </text>
                      </>
                    )}
                  </g>
                )}

                {sorted.map((s, i) => {
                  const wp = waypoints[i];
                  if (!wp) return null;
                  const isActive = activeIdx === i;

                  const labelProps = isHorizontal
                    ? {
                        x: wp.x,
                        y: wp.y + (wp.y >= 50 ? -3.5 : 4.5),
                        textAnchor: "middle" as const,
                      }
                    : {
                        x: wp.x + (wp.x >= 50 ? 4 : -4),
                        y: wp.y + 0.8,
                        textAnchor: (wp.x >= 50 ? "start" : "end") as "start" | "end",
                      };

                  return (
                    <g key={s.id}>
                      {isActive && (
                        <circle cx={wp.x} cy={wp.y} r="4.2" fill="none" stroke="#fbbf24" strokeWidth="0.5" opacity="0.8">
                          <animate attributeName="r" values="3.5;5;3.5" dur="2s" repeatCount="indefinite" />
                          <animate attributeName="opacity" values="0.9;0.3;0.9" dur="2s" repeatCount="indefinite" />
                        </circle>
                      )}
                      <circle
                        cx={wp.x}
                        cy={wp.y}
                        r={isActive ? 2.6 : 2}
                        fill={isActive ? "#fbbf24" : "#0f766e"}
                        stroke="#fff"
                        strokeWidth="0.45"
                      />
                      <text
                        {...labelProps}
                        fontSize="2.6"
                        fill={isActive ? "#fef3c7" : "#cbd5e1"}
                        fontWeight={isActive ? "bold" : "normal"}
                      >
                        {s.province_name}
                      </text>
                    </g>
                  );
                })}

                <g ref={carRef}>
                  <rect x="-2.2" y="-1.4" width="4.4" height="2.8" rx="0.7" fill="#fbbf24" stroke="#fff" strokeWidth="0.35" />
                  <rect x="-1.6" y="-0.8" width="3.2" height="1.2" rx="0.3" fill="#fef3c7" opacity="0.9" />
                  <circle cx="-1.1" cy="1.5" r="0.55" fill="#1e293b" />
                  <circle cx="1.1" cy="1.5" r="0.55" fill="#1e293b" />
                </g>
              </svg>
            </div>

            <p className="mt-2 text-center text-xs text-slate-400 sm:mt-3 sm:text-sm">
              {sorted.length} stops · {isHorizontal ? "left to right on desktop" : "top to bottom on mobile"}
            </p>
          </div>

          <div className="w-full shrink-0 p-3 pb-5 sm:p-4 sm:pb-6 lg:w-[24rem] lg:p-6 xl:w-[28rem]">
            <div className="w-full overflow-hidden rounded-2xl border border-white/15 bg-black/40 shadow-2xl backdrop-blur-md sm:rounded-3xl">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-800 sm:aspect-[4/3]">
                {sorted.map((stop, i) =>
                  stop.image_url ? (
                    <div
                      key={stop.id}
                      className={`absolute inset-0 transition-all duration-700 ease-out ${
                        activeIdx === i ? "scale-100 opacity-100" : "scale-105 opacity-0"
                      }`}
                    >
                      <Image
                        src={stop.image_url}
                        alt={stop.title_en}
                        fill
                        className="object-cover"
                        sizes="(max-width: 1024px) 100vw, 28rem"
                      />
                    </div>
                  ) : null,
                )}
                {!active.image_url && (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-teal-900 to-slate-900">
                    <span className="text-3xl font-semibold text-white/30 sm:text-4xl">{active.province_name.charAt(0)}</span>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 pt-10 sm:p-4 sm:pt-12">
                  <p className="text-[10px] uppercase tracking-widest text-teal-300 sm:text-xs">
                    Stop {activeIdx + 1} of {sorted.length}
                  </p>
                  <p className="text-sm text-white/80">{active.province_name}</p>
                </div>
              </div>

              <div className="p-4 sm:p-6">
                <h3 className="text-lg font-semibold text-white sm:text-xl lg:text-2xl">{active.title_en}</h3>
                {active.description_en && (
                  <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:mt-3">{active.description_en}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
