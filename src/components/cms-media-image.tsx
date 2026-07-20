"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useState } from "react";
import { isUsableImageUrl, resolveImageSrc } from "@/lib/cms-media";
import { cn } from "@/lib/utils";

type CmsMediaImageProps = Omit<ImageProps, "src"> & {
  src?: string | null;
};

/**
 * CMS image — renders nothing (muted placeholder) when no URL is set or load fails.
 * No default/stock fallback images.
 */
export function CmsMediaImage({ src, alt, className, fill, onError, ...props }: CmsMediaImageProps) {
  const [currentSrc, setCurrentSrc] = useState(() => resolveImageSrc(src));
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setCurrentSrc(resolveImageSrc(src));
    setFailed(false);
  }, [src]);

  if (!currentSrc || failed) {
    return (
      <div
        className={cn("bg-muted", fill && "absolute inset-0", className)}
        aria-hidden={!alt}
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
      />
    );
  }

  return (
    <Image
      {...props}
      fill={fill}
      className={className}
      src={currentSrc}
      alt={alt}
      onError={(event) => {
        onError?.(event);
        if (isUsableImageUrl(currentSrc)) setFailed(true);
      }}
    />
  );
}
