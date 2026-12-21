"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { EnquireButton } from "@/components/EnquireButton";
import { Button } from "@/components/ui/Button";
import { StaticWing, UnfoldingWing } from "@/components/ui/Wing";
import { Wordmark } from "@/components/ui/Wordmark";
import { EASE } from "@/lib/motion";
import { useIntroSeen, useReducedMotionSafe } from "@/lib/useIntro";

/**
 * HERO, "The Unfolding Wing".
 *
 * The section is 220vh tall with a 100vh sticky stage inside it, so the stage
 * stays pinned while the visitor scrolls through the extra 120vh. useScroll
 * maps that pinned distance to progress 0..1, and every feather of the wing
 * maps progress to its own rotation (folded -> open) with a small per-feather
 * delay, so the wing opens feather by feather.
 */
export function Hero({
  label,
  line,
  primaryLabel,
}: {
  label: string;
  line: string;
  primaryLabel: string;
}) {
  const reduce = useReducedMotionSafe();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  // Wait for the intro loader before the wordmark writes itself.
  const seen = useIntroSeen();
  const ready = seen !== null;
  const d = seen ? 0.05 : 1.15;

  const contentOpacity = useTransform(scrollYProgress, [0.55, 0.95], [1, 0]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const wingScale = useTransform(scrollYProgress, [0, 1], [0.92, 1.04]);
  const hintOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0]);

  const pinned = !reduce;

  return (
    <section
      ref={ref}
      aria-labelledby="hero-title"
      className={pinned ? "relative h-[220vh]" : "relative h-[100svh] min-h-[640px]"}
    >
      <div className="sticky top-0 flex h-[100svh] min-h-[600px] w-full items-center justify-center overflow-hidden">
        {/* Silver glow behind the wordmark */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[42%] h-[60vmin] w-[90vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(201,204,211,0.09),transparent)]"
        />

        {/* The wing: off-centre, bottom-left, behind everything */}
        <motion.div
          aria-hidden
          style={reduce ? undefined : { scale: wingScale, originX: 0, originY: 1 }}
          className="pointer-events-none absolute -bottom-[6%] -left-[18%] w-[125vw] max-w-[1200px] opacity-80 sm:-left-[8%] sm:w-[85vw] lg:-left-[4%] lg:w-[62vw]"
        >
          {reduce ? (
            <StaticWing openness={1} className="h-auto w-full" />
          ) : (
            <UnfoldingWing progress={scrollYProgress} className="h-auto w-full" />
          )}
        </motion.div>

        {/* Bottom fade so the wing sinks into the page */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-obsidian to-transparent" />

        <motion.div
          style={reduce ? undefined : { opacity: contentOpacity, y: contentY }}
          className="relative z-10 flex flex-col items-center px-6 text-center"
        >
          <h1 id="hero-title" className="sr-only">
            Vinggz, mixed media artist
          </h1>
          <div className="w-[78vw] max-w-[560px] text-moonlight drop-shadow-[0_0_40px_rgba(201,204,211,0.15)]">
            {!ready ? (
              <div className="aspect-[320/120] w-full" />
            ) : (
              <Wordmark animate delay={d} duration={0.5} className="w-full" />
            )}
          </div>

          <motion.p
            className="label mt-6 text-silver"
            initial={{ opacity: 0, y: 14 }}
            animate={!ready ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE, delay: d + 0.3 }}
          >
            {label}
          </motion.p>
          <motion.p
            className="mt-4 max-w-md font-serif text-2xl italic text-moonlight/90 sm:text-3xl"
            initial={{ opacity: 0, y: 14 }}
            animate={!ready ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE, delay: d + 0.33 }}
          >
            {line}
          </motion.p>
          <motion.div
            className="mt-10 flex w-full max-w-xs flex-col items-stretch gap-4 sm:w-auto sm:max-w-none sm:flex-row sm:items-center"
            initial={{ opacity: 0, y: 14 }}
            animate={!ready ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE, delay: d + 0.36 }}
          >
            <Button href="/works" variant="ghost-line" size="lg" className="w-full sm:w-auto">
              {primaryLabel}
            </Button>
            <EnquireButton label="Enquire on WhatsApp" variant="solid-silver" size="lg" className="w-full sm:w-auto" />
          </motion.div>
        </motion.div>

        {pinned ? (
          <motion.div
            aria-hidden
            style={{ opacity: hintOpacity }}
            className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3"
          >
            <span className="label text-smoke">Scroll to unfold</span>
            <motion.span
              className="h-10 w-px origin-top bg-gradient-to-b from-silver to-transparent"
              animate={{ scaleY: [0, 1, 0], originY: [0, 0, 1] }}
              transition={{ duration: 0.7, ease: EASE, repeat: Infinity, repeatDelay: 0.9 }}
            />
          </motion.div>
        ) : null}
      </div>
    </section>
  );
}
