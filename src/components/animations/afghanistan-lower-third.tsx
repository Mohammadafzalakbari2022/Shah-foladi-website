"use client";

import { cn } from "@/lib/utils";

/** Broadcast-style Afghanistan lower third (pin + label) for the hero. */
export function AfghanistanLowerThird({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute bottom-10 start-4 z-30 flex items-end gap-2.5 md:bottom-12 md:start-8",
        className,
      )}
      aria-hidden
    >
      <svg
        className="afg-lower-third__pin h-10 w-8 shrink-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] md:h-12 md:w-9"
        viewBox="0 0 28 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 26 14 26s14-15.5 14-26C28 6.268 21.732 0 14 0z"
          fill="#c62828"
        />
        <circle cx="14" cy="14" r="5.5" fill="#ffffff" />
      </svg>
      <div className="afg-lower-third__copy min-w-0 pb-0.5">
        <p
          className="font-display text-lg font-bold tracking-[0.14em] md:text-2xl"
          style={{ color: "#c62828", textShadow: "0 1px 3px rgba(0,0,0,0.45)" }}
        >
          AFGHANISTAN
        </p>
        <span
          className="afg-lower-third__line mt-1 block h-[3px] rounded-full"
          style={{ backgroundColor: "#c62828" }}
        />
      </div>
    </div>
  );
}
