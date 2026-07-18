"use client";

import Image from "next/image";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200";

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
        {meta && <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{meta}</p>}
        <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
        {summary && <p className="text-sm leading-relaxed text-muted-foreground">{summary}</p>}
        <Link href={href} className="inline-flex text-sm font-medium text-primary underline-offset-4 hover:underline">
          {cta}
        </Link>
      </div>
    </article>
  );
}
