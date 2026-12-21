"use client";

import Image from "next/image";
import { useState } from "react";
import { canOptimize } from "@/lib/images";
import { cn } from "@/lib/utils";
import { FeatherGlyph } from "./Wing";

/** A dark, almost-black blur so every image rises out of the darkness. */
export const DARK_BLUR =
  "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjEwIj48cmVjdCB3aWR0aD0iOCIgaGVpZ2h0PSIxMCIgZmlsbD0iIzExMTExNCIvPjxyZWN0IHk9IjUiIHdpZHRoPSI4IiBoZWlnaHQ9IjUiIGZpbGw9IiMwYjBiMGQiLz48L3N2Zz4=";

/** Graphite frame with the title in serif. Used when an image is missing or fails. */
export function ImagePlaceholder({
  title,
  note,
  className,
}: {
  title?: string | null;
  note?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "absolute inset-0 flex flex-col items-center justify-center gap-4 bg-graphite p-6 text-center",
        className,
      )}
    >
      <span aria-hidden className="absolute inset-3 border border-gunmetal/70" />
      <FeatherGlyph className="h-4 w-14 text-gunmetal" />
      {title ? <span className="font-serif text-xl italic text-silver/80">{title}</span> : null}
      {note ? <span className="label text-smoke">{note}</span> : null}
    </div>
  );
}

/**
 * next/image with fill layout, blur placeholder and a graceful fallback.
 * The parent must be position: relative with a size.
 */
export function ArtworkImage({
  src,
  alt,
  sizes,
  priority = false,
  className,
  fallbackTitle,
}: {
  src: string | null | undefined;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  fallbackTitle?: string | null;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <ImagePlaceholder title={fallbackTitle ?? alt} />;
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      placeholder="blur"
      blurDataURL={DARK_BLUR}
      onError={() => setFailed(true)}
      unoptimized={!canOptimize(src)}
      className={cn("object-cover", className)}
    />
  );
}
