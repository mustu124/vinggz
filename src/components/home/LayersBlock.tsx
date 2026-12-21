"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArtworkImage } from "@/components/ui/ArtworkImage";
import { Container } from "@/components/ui/Container";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { StaticWing } from "@/components/ui/Wing";
import { useReducedMotionSafe } from "@/lib/useIntro";

type Layer = { src: string | null; alt: string };

/**
 * Three images stacked like collage layers. Each moves at its own speed
 * while the block scrolls past, so they slide over one another.
 */
export function LayersBlock({ layers }: { layers: Layer[] }) {
  const reduce = useReducedMotionSafe();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y1 = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [80, -80]);
  const y2 = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [180, -180]);
  const y3 = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [300, -260]);
  const rotate = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-2, 2]);

  const [a, b, c] = [layers[0], layers[1] ?? layers[0], layers[2] ?? layers[0]];

  return (
    <section ref={ref} aria-label="Mixed media layers" className="relative overflow-hidden py-28 sm:py-40">
      <Container size="wide" className="grid items-center gap-20 lg:grid-cols-[1fr_1.2fr]">
        <SectionTitle label="Process" title="Built in" accent="layers">
          Pigment, paper, texture and light, laid one over another until each piece holds its own depth.
        </SectionTitle>

        <div className="relative mx-auto aspect-[4/5] w-full max-w-[620px]">
          <motion.div
            style={{ y: y1 }}
            className="absolute left-0 top-0 h-[72%] w-[62%] overflow-hidden border border-gunmetal bg-graphite"
          >
            {a?.src ? (
              <ArtworkImage src={a.src} alt={a.alt} sizes="(min-width: 1024px) 24vw, 60vw" className="opacity-80" />
            ) : (
              <StaticWing openness={0.6} className="absolute inset-0 h-full w-full opacity-40" />
            )}
          </motion.div>
          <motion.div
            style={{ y: y2, rotate }}
            className="absolute right-0 top-[18%] h-[58%] w-[52%] overflow-hidden border border-gunmetal bg-graphite shadow-[0_40px_80px_-20px_rgba(0,0,0,0.9)]"
          >
            {b?.src ? (
              <ArtworkImage src={b.src} alt={b.alt} sizes="(min-width: 1024px) 20vw, 50vw" />
            ) : (
              <div className="absolute inset-0 bg-feather opacity-20" />
            )}
          </motion.div>
          <motion.div
            style={{ y: y3 }}
            className="absolute bottom-0 left-[22%] h-[40%] w-[44%] overflow-hidden border border-silver/20 bg-graphite shadow-[0_40px_80px_-20px_rgba(0,0,0,0.9)]"
          >
            {c?.src ? (
              <ArtworkImage src={c.src} alt={c.alt} sizes="(min-width: 1024px) 16vw, 44vw" className="grayscale-[40%]" />
            ) : (
              <StaticWing openness={1} className="absolute inset-0 h-full w-full opacity-60" />
            )}
          </motion.div>
        </div>
      </Container>
    </section>
  );
}
