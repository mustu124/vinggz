"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { EnquireButton } from "@/components/EnquireButton";
import { ArtworkImage, ImagePlaceholder } from "@/components/ui/ArtworkImage";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { EASE, fadeUp, inView } from "@/lib/motion";
import type { Artwork } from "@/lib/types";
import { useReducedMotionSafe } from "@/lib/useIntro";

type FrameData = Pick<Artwork, "id" | "slug" | "title" | "medium" | "dimensions" | "cover_image">;

function Frame({ work, index }: { work: FrameData | null; index: number }) {
  const meta = work ? [work.medium, work.dimensions].filter(Boolean).join("  ·  ") : "";
  return (
    <motion.article
      {...inView}
      variants={fadeUp}
      className="group relative flex w-full shrink-0 flex-col gap-6 md:w-[min(30vw,420px)]"
    >
      <div className="silver-glow">
        <motion.div
          className="relative aspect-[3/4] w-full overflow-hidden bg-graphite"
          initial={{ clipPath: "inset(100% 0 0 0)" }}
          whileInView={{ clipPath: "inset(0% 0 0 0)" }}
          viewport={{ once: true, margin: "0px 0px -10% 0px" }}
          transition={{ duration: 0.7, ease: EASE, delay: (index % 3) * 0.04 }}
        >
          {work ? (
            <Link href={`/works/${work.slug}`} aria-label={`View ${work.title}`} className="absolute inset-0 block">
              <motion.div
                className="absolute inset-0"
                initial={{ scale: 1.12, opacity: 0.2 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease: EASE }}
              >
                <ArtworkImage
                  src={work.cover_image}
                  alt={work.title}
                  fallbackTitle={work.title}
                  sizes="(min-width: 768px) 30vw, 100vw"
                  className="img-hover"
                />
              </motion.div>
              <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-obsidian/50 via-transparent to-transparent" />
            </Link>
          ) : (
            <ImagePlaceholder note="Coming soon" />
          )}
        </motion.div>
      </div>

      <div className="flex flex-col gap-3">
        <p className="label text-smoke">{String(index + 1).padStart(2, "0")}</p>
        <h3 className="font-serif text-3xl leading-tight text-moonlight">
          {work ? (
            <Link href={`/works/${work.slug}`} className="link-draw">
              {work.title}
            </Link>
          ) : (
            <span className="italic text-smoke">A new work</span>
          )}
        </h3>
        {meta ? <p className="label text-smoke">{meta}</p> : null}
        {work ? (
          <div className="mt-2">
            <EnquireButton title={work.title} variant="ghost-line" size="sm" />
          </div>
        ) : (
          <p className="label text-smoke">Coming soon</p>
        )}
      </div>
    </motion.article>
  );
}

/**
 * Desktop: the section pins and the strip slides horizontally as you scroll
 * down. Mobile and reduced motion: a vertical stack / native scroll.
 */
export function FeaturedWorks({ works }: { works: Artwork[] }) {
  const reduce = useReducedMotionSafe();
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const [desktop, setDesktop] = useState(false);

  const frames: (FrameData | null)[] = works.length ? works : [null, null, null];

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const measure = () => {
      setDesktop(mq.matches);
      const el = track.current;
      if (!el) return;
      setDistance(Math.max(0, el.scrollWidth - window.innerWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    mq.addEventListener("change", measure);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", measure);
      window.removeEventListener("resize", measure);
    };
  }, [frames.length]);

  const horizontal = desktop && !reduce && distance > 0;
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);

  const header = (
    <Container size="wide" className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
      <SectionTitle label="Selected" title="The Featured" accent="Works" />
      <motion.div {...inView} variants={fadeUp}>
        <Button href="/works" variant="text-link">
          View all works
        </Button>
      </motion.div>
    </Container>
  );

  if (!horizontal) {
    return (
      <section ref={section} aria-label="Featured works" className="relative overflow-x-clip py-28 sm:py-36">
        {header}
        <Container size="wide" className="mt-16">
          <div
            ref={track}
            className="flex flex-col gap-16 md:flex-row md:gap-10 md:overflow-x-auto md:pb-6"
          >
            {frames.map((w, i) => (
              <Frame key={w?.id ?? `placeholder-${i}`} work={w} index={i} />
            ))}
          </div>
        </Container>
      </section>
    );
  }

  return (
    <section
      ref={section}
      aria-label="Featured works"
      className="relative overflow-x-clip"
      style={{ height: `calc(100vh + ${distance}px)` }}
    >
      <div className="sticky top-0 flex h-screen flex-col justify-center gap-14 overflow-hidden pt-20">
        {header}
        <motion.div
          ref={track}
          style={{ x }}
          className="flex w-max gap-12 pl-6 pr-[12vw] sm:pl-10 lg:pl-16"
        >
          {frames.map((w, i) => (
            <div key={w?.id ?? `placeholder-${i}`} className="w-[min(30vw,420px)] [&_.aspect-\[3\/4\]]:max-h-[58vh]">
              <Frame work={w} index={i} />
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
