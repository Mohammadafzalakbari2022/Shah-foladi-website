"use client";

import Image from "next/image";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const FALLBACK = "/media/peace-hope/destinations/bamyan.jpg";

export type GalleryMosaicItem = {
  image_url: string;
  title?: string | null;
  location_tag?: string | null;
};

/** Peace Hope–style asymmetric mosaic (mixed spans, captions on hover). */
export function GalleryMosaic({
  items,
  href,
  viewAllHref,
  viewAllLabel,
}: {
  items: GalleryMosaicItem[];
  /** When set, clicking a preview image opens this page (e.g. full gallery). */
  href?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
}) {
  if (items.length === 0) return null;

  return (
    <div className="space-y-6">
      <div className="grid auto-rows-[140px] grid-cols-2 gap-2 sm:auto-rows-[160px] sm:grid-cols-4 sm:gap-3 md:auto-rows-[180px]">
        {items.map((item, i) => {
          const span = mosaicSpan(i, items.length);
          return (
            <MosaicTile
              key={`${item.image_url}-${i}`}
              item={item}
              span={span}
              href={href}
            />
          );
        })}
      </div>
      {viewAllHref && viewAllLabel ? (
        <div className="flex justify-center">
          <Link href={viewAllHref} className="text-sm font-medium text-primary hover:underline">
            {viewAllLabel}
          </Link>
        </div>
      ) : null}
    </div>
  );
}

function MosaicTile({
  item,
  span,
  href,
}: {
  item: GalleryMosaicItem;
  span: string;
  href?: string;
}) {
  const [src, setSrc] = useState(item.image_url || FALLBACK);
  const label = item.title || item.location_tag || "Gallery";
  const className = cn(
    "media-zoom group relative h-full min-h-0 w-full overflow-hidden rounded-xl bg-muted",
    href && "block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
    span,
  );

  const media = (
    <>
      <Image
        src={src}
        alt={label}
        fill
        className="object-cover"
        sizes="(max-width: 640px) 50vw, 25vw"
        onError={() => setSrc(FALLBACK)}
      />
      {(item.title || item.location_tag) && (
        <figcaption className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/70 to-transparent px-3 pb-3 pt-8 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          {item.location_tag ? (
            <p className="text-[11px] font-semibold uppercase tracking-wider text-white/80">
              {item.location_tag}
            </p>
          ) : null}
          {item.title ? <p className="text-sm font-medium text-white">{item.title}</p> : null}
        </figcaption>
      )}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={className} aria-label={label}>
        {media}
      </Link>
    );
  }

  return <figure className={className}>{media}</figure>;
}

function mosaicSpan(index: number, total: number) {
  const pattern = [
    "col-span-2 row-span-2",
    "col-span-1 row-span-1",
    "col-span-1 row-span-1",
    "col-span-1 row-span-2",
    "col-span-1 row-span-1",
    "col-span-2 row-span-1",
    "col-span-1 row-span-1",
    "col-span-1 row-span-1",
  ];
  if (total <= 2) return index === 0 ? "col-span-2 row-span-2 sm:col-span-2" : "col-span-2 row-span-1 sm:col-span-2";
  return pattern[index % pattern.length]!;
}
