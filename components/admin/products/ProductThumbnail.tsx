/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import { Package } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type ProductThumbnailProps = {
  src: string | null;
  alt: string;
  className?: string;
  iconClassName?: string;
};

export function ProductThumbnail({
  src,
  alt,
  className,
  iconClassName,
}: ProductThumbnailProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = Boolean(src) && failedSrc === src;

  if (!src || failed) {
    return (
      <span
        className={cn(
          "grid shrink-0 place-items-center rounded-lg bg-admin-primary-soft text-admin-primary",
          className,
        )}
      >
        <Package className={cn("h-5 w-5", iconClassName)} />
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailedSrc(src)}
      className={cn(
        "shrink-0 rounded-lg border border-admin-border object-cover",
        className,
      )}
    />
  );
}
