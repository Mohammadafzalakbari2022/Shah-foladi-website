import { cn } from "@/lib/utils";

/**
 * Option D — tiny highland mountain + winding path under the tagline.
 * Bamyan / Wakhan silhouette, drawn as a thin line SVG.
 */
export function HighlandsPathMark({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <svg
      className={cn(
        "highlands-path text-primary",
        compact ? "h-3.5 w-[8rem]" : "h-4 w-[9.5rem] xl:h-[1.1rem] xl:w-[11rem]",
        className,
      )}
      viewBox="0 0 168 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      {/* Bamyan-style highland peaks */}
      <path
        className="highlands-path__mountains"
        d="M2 20 L14 12 L22 17 L36 5 L48 14 L58 8 L72 18 L86 3 L102 13 L116 7 L130 16 L146 6 L164 14"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Winding trail through the valley */}
      <path
        className="highlands-path__trail"
        d="M6 22.5 C20 22.5, 28 20.2, 42 21.2 C58 22.4, 66 18.8, 84 20.2 C102 21.6, 116 18.4, 134 19.8 C148 20.9, 156 19, 164 19.5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeDasharray="2.4 2.6"
        opacity="0.7"
      />
    </svg>
  );
}
