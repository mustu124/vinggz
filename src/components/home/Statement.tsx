"use client";

import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";
import { Container } from "@/components/ui/Container";
import { Divider } from "@/components/ui/Divider";
import { useReducedMotionSafe } from "@/lib/useIntro";

function Word({
  word,
  index,
  total,
  progress,
}: {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const start = index / total;
  const end = start + 1 / total;
  const color = useTransform(progress, [start, end], ["rgba(138,138,147,0.35)", "rgba(255,255,255,1)"]);
  return (
    <motion.span style={{ color }} className="inline">
      {word}{" "}
    </motion.span>
  );
}

/** Words turn from smoke to moonlight as the statement scrolls through the viewport. */
export function Statement({ text, attribution }: { text: string; attribution?: string }) {
  const reduce = useReducedMotionSafe();
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const words = text.split(/\s+/).filter(Boolean);

  return (
    <section aria-label="Artist statement" className="relative py-28 sm:py-40">
      <Container size="default" className="flex flex-col items-center gap-14">
        <p className="label text-smoke">The artist statement</p>
        <p
          ref={ref}
          className="max-w-5xl text-center font-serif text-[1.9rem] leading-[1.25] sm:text-5xl lg:text-[3.6rem]"
        >
          {reduce
            ? text
            : words.map((w, i) => (
                <Word key={i} word={w} index={i} total={words.length} progress={scrollYProgress} />
              ))}
        </p>
        {attribution ? <p className="font-script text-4xl text-silver">{attribution}</p> : null}
        <Divider className="max-w-md" />
      </Container>
    </section>
  );
}
