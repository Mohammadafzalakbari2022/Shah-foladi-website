"use client";

import Image from "next/image";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const FALLBACK_IMAGE = "/media/peace-hope/destinations/bamyan.jpg";

type ContentCardProps = {
  href: string;
  title: string;
  summary?: string;
  imageUrl?: string | null;
  meta?: string;
  cta?: string;
  className?: string;
};

export function ContentCard({
  href,
  title,
  summary,
  imageUrl,
  meta,
  cta = "Learn more",
  className,
}: ContentCardProps) {
  const [src, setSrc] = useState(imageUrl || FALLBACK_IMAGE);

  return (
    <article
      className={cn(
        "group overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-md",
        className,
      )}
    >
      <Link
        href={href}
        className="media-zoom media-overlay relative block aspect-[16/10] bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        aria-label={title}
      >
        <Image
          src={src}
          alt={title}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 33vw"
          onError={() => setSrc(FALLBACK_IMAGE)}
        />
      </Link>
      <div className="space-y-3 p-6">
        {meta && <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{meta}</p>}
        <h3 className="text-xl font-semibold tracking-tight">
          <Link href={href} className="transition hover:text-primary">
            {title}
          </Link>
        </h3>
        {summary && <p className="text-sm leading-relaxed text-muted-foreground">{summary}</p>}
        <Link href={href} className="inline-flex text-sm font-medium text-primary underline-offset-4 hover:underline">
          {cta}
        </Link>
      </div>
    </article>
  );
}
