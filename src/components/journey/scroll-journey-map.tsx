"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import Image from "next/image";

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

const VH_PER_LEG = 100;

export function ScrollJourneyMap({ stops }: { stops: Stop[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const carRef = useRef<SVGCircleElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  const sorted = [...stops].sort((a, b) => a.sort_order - b.sort_order);
  const pathD =
    sorted.length > 1
      ? sorted.reduce((acc, s, i) => `${acc}${i === 0 ? "M" : " L"} ${s.map_x} ${s.map_y}`, "")
      : "M 50 50 L 50 50";

  const scrollHeight = Math.max(sorted.length - 1, 1) * VH_PER_LEG;

  useEffect(() => {
    if (!containerRef.current || !pathRef.current || !carRef.current || sorted.length < 2) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const path = pathRef.current;
    const car = carRef.current;
    const len = path.getTotalLength();

    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top",
        end: `+=${scrollHeight}vh`,
        scrub: true,
        pin: true,
        invalidateOnRefresh: true,
      },
    });

    tl.to(path, { strokeDashoffset: 0, ease: "none", duration: 1 });
    tl.to(
      car,
      {
        motionPath: { path, align: path, alignOrigin: [0.5, 0.5] },
        ease: "none",
        duration: 1,
      },
      0,
    );

    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, [sorted, scrollHeight]);

  if (sorted.length < 2) return null;

  return (
    <section ref={containerRef} className="relative w-full" style={{ height: `${scrollHeight + 100}vh` }}>
      <div className="flex h-screen w-full flex-col items-center justify-center bg-muted/30 px-4">
        <h2 className="mb-4 text-center text-2xl font-semibold sm:text-3xl">Your journey across Afghanistan</h2>
        <div className="relative aspect-[4/3] w-full max-w-5xl">
          <svg viewBox="0 0 100 100" className="h-full w-full rounded-3xl border border-border bg-card">
            <rect x="5" y="10" width="90" height="80" rx="4" fill="var(--muted)" opacity="0.5" />
            <path ref={pathRef} d={pathD} fill="none" stroke="var(--primary)" strokeWidth="1.5" strokeLinecap="round" />
            {sorted.map((s) => (
              <circle key={s.id} cx={s.map_x} cy={s.map_y} r="2" fill="var(--secondary-custom, #134e4a)" />
            ))}
            <circle ref={carRef} r="2.5" fill="var(--accent-custom, #2dd4bf)" />
          </svg>
        </div>
        <div className="mt-6 grid w-full max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((s) => (
            <div key={s.id} className="overflow-hidden rounded-2xl border border-border bg-card">
              {s.image_url && (
                <div className="relative aspect-video">
                  <Image src={s.image_url} alt={s.title_en} fill className="object-cover" sizes="33vw" />
                </div>
              )}
              <div className="p-4">
                <p className="text-xs uppercase tracking-widest text-muted-foreground">{s.province_name}</p>
                <p className="font-semibold">{s.title_en}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
