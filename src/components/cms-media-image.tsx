"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useState } from "react";
import { CMS_IMAGE_FALLBACK, isUsableImageUrl, resolveImageSrc } from "@/lib/cms-media";

type CmsMediaImageProps = Omit<ImageProps, "src"> & {
  src?: string | null;
  fallback?: string;
};

/**
 * CMS image with fallback + onError recovery (Next.js optimizer failures stay silent in console).
 */
export function CmsMediaImage({
  src,
  fallback = CMS_IMAGE_FALLBACK,
  alt,
  onError,
  ...props
}: CmsMediaImageProps) {
  const [currentSrc, setCurrentSrc] = useState(() => resolveImageSrc(src, fallback));

  useEffect(() => {
    setCurrentSrc(resolveImageSrc(src, fallback));
  }, [src, fallback]);

  return (
    <Image
      {...props}
      src={currentSrc}
      alt={alt}
      onError={(event) => {
        onError?.(event);
        if (isUsableImageUrl(currentSrc) && currentSrc !== fallback) {
          setCurrentSrc(fallback);
        }
      }}
    />
  );
}
