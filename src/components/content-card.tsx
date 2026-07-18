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
    <Link
      href={href}
      aria-label={title}
      className={cn(
        "group pressable block overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
        className,
      )}
    >
      <article>
        <div className="media-zoom media-overlay relative aspect-[16/10] bg-muted">
          <Image
            src={src}
            alt={title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 33vw"
            onError={() => setSrc(FALLBACK_IMAGE)}
          />
        </div>
        <div className="space-y-3 p-6">
          {meta && <p className="text-xs uppercase tracking-[0.2em] text-secondary">{meta}</p>}
          <h3 className="text-xl font-semibold tracking-tight transition group-hover:text-primary">{title}</h3>
          {summary && <p className="text-sm leading-relaxed text-muted-foreground">{summary}</p>}
          <span className="inline-flex text-sm font-medium text-primary underline-offset-4 group-hover:underline">
            {cta}
          </span>
        </div>
      </article>
    </Link>
  );
}
