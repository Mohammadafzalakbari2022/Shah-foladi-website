"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import Image from "next/image";
import {
  AFGHANISTAN_MAP_PATH,
  activeStopIndex,
  buildJourneyPath,
  journeyScrollHeight,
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
  const pathD = buildJourneyPath(sorted);
  const scrollVh = journeyScrollHeight(sorted.length, SCROLL_VH_PER_LEG);
  const active = sorted[activeIdx] ?? sorted[0];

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
        {/* Background province image */}
        {active?.image_url && (
          <div className="absolute inset-0 opacity-30 transition-opacity duration-700">
            <Image src={active.image_url} alt="" fill className="object-cover" sizes="100vw" priority />
            <div className="absolute inset-0 bg-slate-950/70" />
          </div>
        )}

        <div className="relative z-10 flex h-full w-full flex-col lg:flex-row">
          {/* Map panel — full width on mobile, left on desktop */}
          <div className="flex flex-1 flex-col items-center justify-center px-4 py-8 lg:px-8">
            <p className="mb-2 text-xs uppercase tracking-[0.35em] text-teal-300/80">Scroll to travel</p>
            <h2 className="mb-6 text-center text-2xl font-semibold text-white sm:text-4xl">
              Your journey across Afghanistan
            </h2>

            <div className="relative aspect-[4/3] w-full max-w-2xl lg:max-w-none lg:flex-1">
              <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-2xl" preserveAspectRatio="xMidYMid meet">
                <defs>
                  <linearGradient id="mapGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#134e4a" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#0f766e" stopOpacity="0.4" />
                  </linearGradient>
                  <filter id="glow">
                    <feGaussianBlur stdDeviation="0.8" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                <path d={AFGHANISTAN_MAP_PATH} fill="url(#mapGrad)" stroke="#2dd4bf" strokeWidth="0.4" opacity="0.9" />

                <path
                  ref={pathRef}
                  d={pathD}
                  fill="none"
                  stroke="#2dd4bf"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter="url(#glow)"
                  opacity="0.9"
                />

                {sorted.map((s, i) => (
                  <g key={s.id}>
                    <circle
                      cx={s.map_x}
                      cy={s.map_y}
                      r={activeIdx === i ? 2.8 : 2}
                      fill={activeIdx === i ? "#fbbf24" : "#0f766e"}
                      stroke="#fff"
                      strokeWidth="0.4"
                      className="transition-all duration-300"
                    />
                    <text
                      x={s.map_x}
                      y={s.map_y - 3.5}
                      textAnchor="middle"
                      fontSize="3"
                      fill="#e2e8f0"
                      fontWeight={activeIdx === i ? "bold" : "normal"}
                    >
                      {s.province_name}
                    </text>
                  </g>
                ))}

                <g ref={carRef}>
                  <rect x="-2" y="-1.2" width="4" height="2.4" rx="0.6" fill="#fbbf24" stroke="#fff" strokeWidth="0.3" />
                  <circle cx="-1" cy="1.2" r="0.5" fill="#1e293b" />
                  <circle cx="1" cy="1.2" r="0.5" fill="#1e293b" />
                </g>
              </svg>
            </div>

            <p className="mt-4 text-center text-sm text-slate-400">
              {sorted.length} provinces · ~{scrollVh}vh scroll journey
            </p>
          </div>

          {/* Active province card */}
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
