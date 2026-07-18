"use client";

import { cn } from "@/lib/utils";

/** Classic airport / souvenir “I ♥ Afghanistan” badge with a bouncing heart. */
export function ILoveAfghanistan({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute bottom-10 start-4 z-30 md:bottom-12 md:start-8",
        className,
      )}
      aria-hidden
    >
      <div className="i-love-afg inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-black/35 px-3.5 py-2 shadow-lg backdrop-blur-sm md:gap-2.5 md:px-4 md:py-2.5">
        <span className="font-display text-base font-bold tracking-wide text-white md:text-xl">I</span>
        <svg
          className="i-love-afg__heart h-5 w-5 shrink-0 md:h-6 md:w-6"
          viewBox="0 0 24 24"
          fill="#ef4444"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M12 21s-6.7-4.35-9.33-8.1C.8 10.1 1.5 6.6 4.4 5.15 6.3 4.2 8.55 4.65 10 6.2L12 8.35 14 6.2c1.45-1.55 3.7-2 5.6-1.05 2.9 1.45 3.6 4.95 1.73 7.75C18.7 16.65 12 21 12 21z" />
        </svg>
        <span className="font-display text-base font-bold tracking-[0.06em] text-white md:text-xl">
          AFGHANISTAN
        </span>
      </div>
    </div>
  );
}
