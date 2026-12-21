"use client";

import { motion } from "framer-motion";
import { ArtworkImage } from "@/components/ui/ArtworkImage";
import { EASE } from "@/lib/motion";

/** Full-height first image with a quick Ken Burns settle (1.06 -> 1.0 over 0.7s). */
export function DetailHero({ src, title }: { src: string; title: string }) {
  return (
    <section aria-label={title} className="relative h-[100svh] min-h-[560px] w-full overflow-hidden bg-obsidian">
      {/* Blurred, dimmed copy fills the frame behind the uncropped artwork */}
      <div aria-hidden className="absolute inset-0 scale-110 opacity-25 blur-3xl">
        <ArtworkImage src={src} alt="" sizes="20vw" />
      </div>
      <motion.div
        className="absolute inset-0 px-4 pb-16 pt-24 sm:px-10 sm:pt-28"
        initial={{ scale: 1.06, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ scale: { duration: 0.7, ease: EASE }, opacity: { duration: 0.7, ease: EASE } }}
      >
        <div className="relative h-full w-full">
          <ArtworkImage
            src={src}
            alt={title}
            fallbackTitle={title}
            sizes="100vw"
            priority
            className="!object-contain"
          />
        </div>
      </motion.div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-obsidian to-transparent" />
    </section>
  );
}
