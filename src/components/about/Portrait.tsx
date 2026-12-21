"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArtworkImage, ImagePlaceholder } from "@/components/ui/ArtworkImage";
import { StaticWing } from "@/components/ui/Wing";
import { useReducedMotionSafe } from "@/lib/useIntro";

/**
 * Large portrait with a slow parallax drift. With no image yet it shows the
 * wing artwork, or (fallback="frame") a graphite frame with a note.
 */
export function Portrait({
  src,
  alt,
  fallback = "wing",
  className,
  contain = false,
}: {
  src?: string;
  alt: string;
  fallback?: "wing" | "frame";
  className?: string;
  /** Show the whole photo, resized to fit: no crop and no parallax overscan. */
  contain?: boolean;
}) {
  const reduce = useReducedMotionSafe();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce || contain ? ["0%", "0%"] : ["-8%", "8%"]);

  return (
    <div
      ref={ref}
      className={className ?? "relative aspect-[4/5] w-full overflow-hidden border border-gunmetal bg-graphite lg:aspect-[3/4]"}
    >
      <motion.div style={{ y }} className={contain ? "absolute inset-0" : "absolute -inset-y-[10%] inset-x-0"}>
        {src ? (
          <ArtworkImage src={src} alt={alt} sizes="(min-width: 1024px) 45vw, 100vw" priority className={contain ? "object-contain" : undefined} />
        ) : fallback === "frame" ? (
          <ImagePlaceholder note="Portrait coming soon" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <StaticWing openness={1} className="w-[120%] max-w-none opacity-50" />
          </div>
        )}
      </motion.div>
      {contain ? null : (
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/70 via-transparent to-transparent" />
      )}
    </div>
  );
}
