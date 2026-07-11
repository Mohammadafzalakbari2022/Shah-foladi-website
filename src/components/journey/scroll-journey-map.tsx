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
  SCROLL_VH_PER_LEG,
} from "@/lib/journey/build-path";

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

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

  const sorted = [...stops].sort((a, b) => a.sort_order - b.sort_order);
  const waypoints = layoutRoadWaypoints(sorted);
  const pathD = buildJourneyPath(waypoints);
  const scrollVh = journeyScrollHeight(sorted.length, SCROLL_VH_PER_LEG);
  const active = sorted[activeIdx] ?? sorted[0];
  const first = waypoints[0];
  const last = waypoints[waypoints.length - 1];

  useEffect(() => {
    if (!wrapperRef.current || !pinRef.current || !pathRef.current || !carRef.current || sorted.length < 2) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const path = pathRef.current;
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });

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

    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, [sorted, scrollVh]);

  if (sorted.length < 2 || !pathD) return null;

  return (
    <section ref={wrapperRef} className="relative w-full" style={{ height: `${scrollVh + 100}vh` }}>
      <div ref={pinRef} className="relative h-screen w-full overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
        {active?.image_url && (
          <div className="absolute inset-0 opacity-20 transition-opacity duration-700">
            <Image src={active.image_url} alt="" fill className="object-cover" sizes="100vw" priority />
            <div className="absolute inset-0 bg-slate-950/80" />
          </div>
        )}

        <div className="relative z-10 flex h-full w-full flex-col lg:flex-row">
          <div className="flex flex-1 flex-col items-center justify-center px-4 py-6 lg:px-8">
            <p className="mb-2 text-xs uppercase tracking-[0.35em] text-teal-300/80">Scroll the route</p>
            <h2 className="mb-4 text-center text-2xl font-semibold text-white sm:text-4xl">
              Your journey across Afghanistan
            </h2>

            {/* Vertical road-map panel */}
            <div className="relative mx-auto w-full max-w-md flex-1 lg:max-w-lg">
              <svg viewBox="0 0 60 100" className="h-full w-full" preserveAspectRatio="xMidYMid meet">
                <defs>
                  <linearGradient id="roadGrad" x1="0%" y1="0%" x2="0%" y2="100%">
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

                {/* Map paper frame */}
                <rect x="4" y="4" width="52" height="92" rx="3" fill="#0f172a" stroke="#334155" strokeWidth="0.5" opacity="0.9" />

                {/* Road base (wide asphalt) */}
                <path d={pathD} fill="none" stroke="url(#roadGrad)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" opacity="0.95" />

                {/* Road edge lines */}
                <path d={pathD} fill="none" stroke="#64748b" strokeWidth="7.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.35" />

                {/* Center dashed lane markings */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth="0.35"
                  strokeLinecap="round"
                  strokeDasharray="1.2 1.8"
                  opacity="0.7"
                />

                {/* Animated travelled route */}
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

                {/* START marker */}
                {first && (
                  <g>
                    <circle cx={first.x} cy={first.y - 4} r="2.2" fill="#22c55e" stroke="#fff" strokeWidth="0.4" />
                    <text x={first.x} y={first.y - 6.5} textAnchor="middle" fontSize="2.2" fill="#86efac" fontWeight="bold">
                      START
                    </text>
                  </g>
                )}

                {/* FINISH marker */}
                {last && (
                  <g>
                    <rect x={last.x - 2} y={last.y + 2.5} width="4" height="3" fill="#ef4444" stroke="#fff" strokeWidth="0.3" rx="0.3" />
                    <line x1={last.x} y1={last.y + 2.5} x2={last.x} y2={last.y + 1} stroke="#ef4444" strokeWidth="0.5" />
                    <text x={last.x} y={last.y + 7.5} textAnchor="middle" fontSize="2.2" fill="#fca5a5" fontWeight="bold">
                      FINISH
                    </text>
                  </g>
                )}

                {/* Waypoint stops along the road */}
                {sorted.map((s, i) => {
                  const wp = waypoints[i];
                  if (!wp) return null;
                  const isActive = activeIdx === i;
                  return (
                    <g key={s.id}>
                      <circle
                        cx={wp.x}
                        cy={wp.y}
                        r={isActive ? 2.6 : 2}
                        fill={isActive ? "#fbbf24" : "#0f766e"}
                        stroke="#fff"
                        strokeWidth="0.45"
                      />
                      <text
                        x={wp.x + (wp.x >= 50 ? 4 : -4)}
                        y={wp.y + 0.8}
                        textAnchor={wp.x >= 50 ? "start" : "end"}
                        fontSize="2.6"
                        fill={isActive ? "#fef3c7" : "#cbd5e1"}
                        fontWeight={isActive ? "bold" : "normal"}
                      >
                        {s.province_name}
                      </text>
                    </g>
                  );
                })}

                {/* Car travelling the road */}
                <g ref={carRef}>
                  <rect x="-2.2" y="-1.4" width="4.4" height="2.8" rx="0.7" fill="#fbbf24" stroke="#fff" strokeWidth="0.35" />
                  <rect x="-1.6" y="-0.8" width="3.2" height="1.2" rx="0.3" fill="#fef3c7" opacity="0.9" />
                  <circle cx="-1.1" cy="1.5" r="0.55" fill="#1e293b" />
                  <circle cx="1.1" cy="1.5" r="0.55" fill="#1e293b" />
                </g>
              </svg>
            </div>

            <p className="mt-3 text-center text-sm text-slate-400">
              {sorted.length} stops · scroll to drive the route
            </p>
          </div>

          <div className="flex w-full items-end p-4 lg:w-96 lg:items-center lg:p-8">
            <div
              key={active.id}
              className="w-full rounded-3xl border border-white/10 bg-white/10 p-6 backdrop-blur-md transition-all duration-500"
            >
              <p className="text-xs uppercase tracking-widest text-teal-300">
                Stop {activeIdx + 1} of {sorted.length}
              </p>
              <p className="mt-1 text-sm text-slate-300">{active.province_name}</p>
              <h3 className="mt-2 text-xl font-semibold text-white sm:text-2xl">{active.title_en}</h3>
              {active.description_en && (
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{active.description_en}</p>
              )}
              {active.image_url && (
                <div className="relative mt-4 aspect-video overflow-hidden rounded-2xl lg:hidden">
                  <Image src={active.image_url} alt={active.title_en} fill className="object-cover" sizes="100vw" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
