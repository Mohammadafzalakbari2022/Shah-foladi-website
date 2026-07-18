"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";

const AUTO_INTERVAL_MS = 6000;

export type HeroSlide = {
  image_url: string;
  title_en: string;
  title_dari?: string | null;
  title_pashto?: string | null;
  subtitle_en?: string | null;
  subtitle_dari?: string | null;
  subtitle_pashto?: string | null;
  cta_primary_label_en?: string | null;
  cta_primary_href?: string | null;
  cta_secondary_label_en?: string | null;
  cta_secondary_href?: string | null;
};

function pickTitle(slide: HeroSlide, locale: Locale) {
  if (locale === "dari" && slide.title_dari) return slide.title_dari;
  if (locale === "ps" && slide.title_pashto) return slide.title_pashto;
  return slide.title_en;
}

function pickSubtitle(slide: HeroSlide, locale: Locale) {
  if (locale === "dari" && slide.subtitle_dari) return slide.subtitle_dari;
  if (locale === "ps" && slide.subtitle_pashto) return slide.subtitle_pashto;
  return slide.subtitle_en ?? "";
}

export function HeroCarousel({
  slides,
  locale,
  fallbackPrimaryCta,
  fallbackSecondaryCta,
}: {
  slides: HeroSlide[];
  locale: Locale;
  fallbackPrimaryCta: string;
  fallbackSecondaryCta: string;
}) {
  const items =
    slides.length > 0
      ? slides
      : [
          {
            image_url: "/brand/logo-transparent.png",
            title_en: "Shah Foladi Travel",
            subtitle_en: "Explore Afghanistan with confidence.",
            cta_primary_href: "/packages",
            cta_secondary_href: "/book",
          },
        ];

  const [index, setIndex] = useState(0);
  const [transitioning, setTransitioning] = useState(false);
  const touchStartX = useRef(0);
  const touchDelta = useRef(0);
  const paused = useRef(false);

  const goTo = useCallback(
    (next: number) => {
      const normalized = ((next % items.length) + items.length) % items.length;
      if (normalized === index || transitioning) return;
      setTransitioning(true);
      window.setTimeout(() => {
        setIndex(normalized);
        window.setTimeout(() => setTransitioning(false), 280);
      }, 180);
    },
    [items.length, index, transitioning],
  );

  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);

  useEffect(() => {
    if (items.length < 2) return;
    const timer = window.setInterval(() => {
      if (!paused.current) {
        setTransitioning(true);
        window.setTimeout(() => {
          setIndex((i) => (i + 1) % items.length);
          window.setTimeout(() => setTransitioning(false), 280);
        }, 180);
      }
    }, AUTO_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [items.length]);

  const slide = items[index]!;
  const title = pickTitle(slide, locale);
  const subtitle = pickSubtitle(slide, locale);
  const primaryHref = slide.cta_primary_href || "/packages";
  const secondaryHref = slide.cta_secondary_href || "/book";
  const primaryLabel = slide.cta_primary_label_en || fallbackPrimaryCta;
  const secondaryLabel = slide.cta_secondary_label_en || fallbackSecondaryCta;

  return (
    <section
      className="relative overflow-hidden"
      onMouseEnter={() => {
        paused.current = true;
      }}
      onMouseLeave={() => {
        paused.current = false;
      }}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
        touchDelta.current = 0;
        paused.current = true;
      }}
      onTouchMove={(e) => {
        touchDelta.current = e.touches[0].clientX - touchStartX.current;
      }}
      onTouchEnd={() => {
        if (touchDelta.current > 50) prev();
        else if (touchDelta.current < -50) next();
        touchDelta.current = 0;
        paused.current = false;
      }}
    >
      <div className="absolute inset-0">
        {items.map((item, i) => (
          <div
            key={`${item.image_url}-${i}`}
            className={cn(
              "absolute inset-0 transition-opacity duration-300",
              i === index ? "opacity-100" : "pointer-events-none opacity-0",
            )}
            aria-hidden={i !== index}
          >
            <Image
              src={item.image_url}
              alt={pickTitle(item, locale)}
              fill
              priority={i === 0}
              className="object-cover"
              sizes="100vw"
            />
          </div>
        ))}
        <div className="absolute inset-0 bg-black/50" />

        {/* Box wipe — clear indication the hero slide changed */}
        <div
          className={cn(
            "pointer-events-none absolute inset-0 z-[5] flex items-center justify-center transition-opacity duration-150",
            transitioning ? "opacity-100" : "opacity-0",
          )}
          aria-hidden
        >
          <div
            className={cn(
              "h-[72%] w-[78%] max-w-5xl border-[3px] border-white/95 bg-white/25 shadow-[0_0_0_9999px_rgba(255,255,255,0.55)] backdrop-blur-[1px] transition-transform duration-300 ease-out",
              transitioning ? "scale-100 opacity-100" : "scale-90 opacity-0",
            )}
          />
        </div>
      </div>

      {items.length > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            className="absolute start-3 top-1/2 z-20 hidden -translate-y-1/2 rounded-full border border-white/25 bg-black/40 p-2 text-white backdrop-blur-sm transition hover:bg-black/60 sm:inline-flex"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={next}
            className="absolute end-3 top-1/2 z-20 hidden -translate-y-1/2 rounded-full border border-white/25 bg-black/40 p-2 text-white backdrop-blur-sm transition hover:bg-black/60 sm:inline-flex"
            aria-label="Next slide"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <div className="absolute bottom-6 start-1/2 z-20 flex -translate-x-1/2 gap-2">
            {items.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                className={cn(
                  "h-2.5 rounded-full border border-white/40 transition-all duration-200",
                  i === index ? "w-8 bg-white" : "w-2.5 bg-white/40 hover:bg-white/70",
                )}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}

      <div className="relative z-10">
        <div
          key={index}
          className="mx-auto flex max-w-7xl flex-col items-center px-4 py-28 text-center text-white md:px-6 md:py-36"
          style={{ animation: "heroCopyIn 320ms ease-out" }}
        >
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight md:text-6xl">{title}</h1>
          {subtitle ? <p className="mt-6 max-w-2xl text-lg text-white/90">{subtitle}</p> : null}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href={primaryHref} className="btn-ghost-hero rounded-[3px] px-6 py-3 text-sm font-medium md:text-base">
              {primaryLabel}
            </Link>
            <Link href={secondaryHref} className="btn-ghost-hero rounded-[3px] px-6 py-3 text-sm font-medium md:text-base">
              {secondaryLabel}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
