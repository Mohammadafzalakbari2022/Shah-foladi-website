"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import {
  activeStopIndex,
  buildJourneyPath,
  journeyScrollHeight,
  layoutGeographicWaypoints,
  roadViewBox,
  SCROLL_VH_PER_LEG,
  stopProgressThresholds,
  visitedStopIndices,
  waypointToPercent,
} from "@/lib/journey/build-path";
import { pathTangentAngle, pointOnPath, shortestRotation } from "@/lib/journey/path-follow";
import { provinceSlug } from "@/lib/journey/province-geo";

gsap.registerPlugin(ScrollTrigger);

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

/** Isometric mini-van — drawn facing east (+X); rotation applied along path tangent */
function IsometricVan({ busRef }: { busRef: RefObject<SVGGElement | null> }) {
  return (
    <g ref={busRef} style={{ willChange: "transform" }}>
      <defs>
        <linearGradient id="vanRoof" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
        <linearGradient id="vanSide" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0ea5e9" />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>
        <linearGradient id="vanFront" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#0ea5e9" />
        </linearGradient>
      </defs>

      <ellipse cx="0" cy="2.8" rx="4.2" ry="1" fill="#000" opacity="0.22" />

      {/* underside / chassis */}
      <path d="M-3.8 1.6 L3.6 1.6 L4.4 2.4 L-3 2.4 Z" fill="#1e3a5f" />

      {/* right face */}
      <path d="M-3.6 -0.2 L2.8 -0.2 L3.6 1.6 L-2.8 1.6 Z" fill="url(#vanSide)" stroke="#bae6fd" strokeWidth="0.15" />

      {/* roof (top face) */}
      <path d="M-3.6 -0.2 L-2.2 -1.6 L3.2 -1.6 L2.8 -0.2 Z" fill="url(#vanRoof)" stroke="#e0f2fe" strokeWidth="0.15" />

      {/* windshield + front */}
      <path d="M2.8 -0.2 L3.8 -0.8 L3.8 0.8 L3.6 1.6 L2.8 -0.2 Z" fill="url(#vanFront)" stroke="#f0f9ff" strokeWidth="0.15" />
      <path d="M3.0 -0.1 L3.55 -0.55 L3.55 0.45 L3.2 1.1 Z" fill="#e0f2fe" opacity="0.85" />

      {/* stripe */}
      <path d="M-3.2 0.5 L2.6 0.5 L2.7 1.1 L-3.1 1.1 Z" fill="#fbbf24" opacity="0.9" />

      {/* wheels — 3D ellipses */}
      <ellipse cx="-2.1" cy="2.2" rx="0.85" ry="0.55" fill="#0f172a" stroke="#94a3b8" strokeWidth="0.2" />
      <ellipse cx="-2.1" cy="2.2" rx="0.4" ry="0.25" fill="#475569" />
      <ellipse cx="1.8" cy="2.2" rx="0.85" ry="0.55" fill="#0f172a" stroke="#94a3b8" strokeWidth="0.2" />
      <ellipse cx="1.8" cy="2.2" rx="0.4" ry="0.25" fill="#475569" />

      {/* headlight */}
      <circle cx="3.75" cy="0.35" r="0.28" fill="#fef9c3" opacity="0.95" />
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

  const [activeIdx, setActiveIdx] = useState(-1);
  const [showCelebration, setShowCelebration] = useState(false);

  const sorted = useMemo(() => [...stops].sort((a, b) => a.sort_order - b.sort_order), [stops]);
  const stopsKey = sorted.map((s) => s.id).join(",");

  const { waypoints, bounds } = useMemo(() => layoutGeographicWaypoints(sorted), [sorted]);
  const pathD = useMemo(() => buildJourneyPath(waypoints), [waypoints]);
  const scrollVh = useMemo(() => journeyScrollHeight(waypoints, SCROLL_VH_PER_LEG), [waypoints]);
  const thresholds = useMemo(() => stopProgressThresholds(waypoints), [waypoints]);
  const viewBox = roadViewBox(bounds);
  const mapAspect = bounds.width / bounds.height;

  const active = activeIdx >= 0 ? sorted[activeIdx] : null;
  const visited = visitedStopIndices(activeIdx);
  const first = waypoints[0];
  const last = waypoints[waypoints.length - 1];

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
    const startRot = pathTangentAngle(path, 0);
    gsap.set(bus, { x: startPt.x, y: startPt.y, rotation: startRot, transformOrigin: "0px 0px", svgOrigin: "0 0" });

    const motion = { progress: 0, rotation: startRot };

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: wrapperRef.current,
        start: "top top",
        end: `+=${scrollVh}vh`,
        scrub: 1.2,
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
        onUpdate: () => {
          const pt = pointOnPath(path, motion.progress);
          const targetRot = pathTangentAngle(path, motion.progress);
          motion.rotation = shortestRotation(motion.rotation, targetRot);
          gsap.set(bus, {
            x: pt.x,
            y: pt.y,
            rotation: motion.rotation,
            transformOrigin: "0px 0px",
          });
        },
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
  }, [stopsKey, scrollVh, pathD, sorted.length, thresholds]);

  if (sorted.length < 2 || !pathD) return null;

  return (
    <section ref={wrapperRef} className="relative w-full">
      <div ref={pinRef} className="relative h-screen w-full overflow-hidden bg-slate-950">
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

        <div className="relative z-10 flex h-screen w-full flex-col items-center justify-center px-4 py-4 sm:px-6">
          <div className="mb-3 text-center">
            <p className="text-[10px] uppercase tracking-[0.35em] text-teal-300/90 sm:text-xs">Approximate geographic route</p>
            <h2 className="mt-1 text-lg font-semibold text-white drop-shadow-lg sm:text-2xl lg:text-3xl">
              Your journey across Afghanistan
            </h2>
            <p className="mt-1 text-[10px] text-white/50 sm:text-xs">~70% map accuracy · order set in admin dashboard</p>
          </div>

          <div
            className="relative mx-auto w-full max-w-3xl shrink-0"
            style={{ aspectRatio: mapAspect, maxHeight: "min(52vh, 520px)" }}
          >
            <svg viewBox={viewBox} className="h-full w-full" preserveAspectRatio="xMidYMid meet">
              <defs>
                <linearGradient id="roadGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#475569" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#1e293b" stopOpacity="0.95" />
                </linearGradient>
              </defs>

              <rect
                x={bounds.minX}
                y={bounds.minY}
                width={bounds.width}
                height={bounds.height}
                rx="2"
                fill="#0f172a"
                fillOpacity="0.35"
                stroke="#334155"
                strokeWidth="0.4"
              />

              <path d={pathD} fill="none" stroke="url(#roadGrad)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d={pathD} fill="none" stroke="#fde68a" strokeWidth="0.3" strokeLinecap="round" strokeDasharray="1.5 2" opacity="0.75" />
              <path
                ref={pathRef}
                d={pathD}
                fill="none"
                stroke="#2dd4bf"
                strokeWidth="0.45"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.9"
              />

              {first && (
                <g>
                  <circle cx={first.x} cy={first.y} r="2" fill="#22c55e" stroke="#fff" strokeWidth="0.4" />
                  <text x={first.x} y={first.y - 3.5} textAnchor="middle" fontSize="2.2" fill="#bbf7d0" fontWeight="bold">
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
                  <circle cx={last.x} cy={last.y} r="2.4" fill="#ef4444" stroke="#fff" strokeWidth="0.45" />
                  <text x={last.x} y={last.y + 5} textAnchor="middle" fontSize="2.2" fill="#fecaca" fontWeight="bold">
                    FINISH
                  </text>
                </g>
              )}

              {visited.map((i) => {
                const wp = waypoints[i];
                if (!wp) return null;
                return (
                  <g key={`visited-${sorted[i].id}`}>
                    <circle cx={wp.x} cy={wp.y} r="1.4" fill="#0f766e" stroke="#5eead4" strokeWidth="0.3" opacity="0.75" />
                  </g>
                );
              })}

              <IsometricVan busRef={busRef} />
            </svg>

            {activeIdx >= 0 &&
              (() => {
                const wp = waypoints[activeIdx];
                const stop = sorted[activeIdx];
                if (!wp || !stop) return null;
                const pos = waypointToPercent(wp, bounds);
                const slug = provinceSlug(stop.province_name);

                return (
                  <div
                    className="absolute z-20 -translate-x-1/2 -translate-y-full pb-2 transition-opacity duration-500"
                    style={{ left: pos.left, top: pos.top }}
                  >
                    <Link
                      href={`/provinces/${slug}`}
                      className="group flex items-center gap-2 rounded-xl border border-white/30 bg-black/75 p-1.5 backdrop-blur-md transition hover:border-teal-300/80 hover:bg-black/90 sm:p-2"
                    >
                      {stop.image_url && (
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-teal-300/80 sm:h-14 sm:w-14">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={stop.image_url} alt={stop.province_name} className="h-full w-full object-cover" />
                        </div>
                      )}
                      <div className="pr-1">
                        <p className="text-[9px] uppercase tracking-widest text-teal-300 sm:text-[10px]">Now visiting</p>
                        <p className="whitespace-nowrap text-xs font-semibold text-white group-hover:text-teal-100 sm:text-sm">
                          {stop.province_name}
                        </p>
                        <p className="text-[9px] text-white/60 sm:text-[10px]">Tap for details →</p>
                      </div>
                    </Link>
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
                <Link
                  href={`/provinces/${provinceSlug(active.province_name)}`}
                  className="mt-3 inline-flex rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition hover:bg-white/20 sm:text-sm"
                >
                  Explore {active.province_name}
                </Link>
              </div>
            ) : (
              <p className="text-xs text-white/60 sm:text-sm">Scroll to begin your journey from Kabul…</p>
            )}
          </div>

          <p className="mt-3 text-[10px] text-white/45 sm:text-xs">
            {sorted.length} provinces · longer legs = more scroll · route order from admin
          </p>
        </div>
      </div>
    </section>
  );
}
