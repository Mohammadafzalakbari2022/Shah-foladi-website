"use client";

import { cn } from "@/lib/utils";

/** Broadcast-style lower third inspired by IconScout Afghanistan lower-third (premium). */
export function AfghanistanLowerThird({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "afg-lower-third pointer-events-none absolute bottom-8 start-4 z-20 flex items-end gap-2.5 md:bottom-10 md:start-8",
        className,
      )}
      aria-hidden
    >
      <svg
        className="afg-lower-third__pin h-9 w-7 shrink-0 drop-shadow-md md:h-11 md:w-8"
        viewBox="0 0 28 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 26 14 26s14-15.5 14-26C28 6.268 21.732 0 14 0z"
          fill="currentColor"
          className="text-[#c62828]"
        />
        <circle cx="14" cy="14" r="5.5" fill="#fff" />
      </svg>
      <div className="afg-lower-third__copy min-w-0 pb-0.5">
        <p className="font-display text-lg font-bold tracking-[0.14em] text-[#c62828] drop-shadow-sm md:text-2xl">
          AFGHANISTAN
        </p>
        <span className="afg-lower-third__line mt-1 block h-[3px] rounded-full bg-[#c62828]" />
      </div>
    </div>
  );
}
