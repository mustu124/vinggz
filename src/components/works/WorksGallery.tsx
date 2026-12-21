"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { DARK_BLUR, ImagePlaceholder } from "@/components/ui/ArtworkImage";
import { canOptimize } from "@/lib/images";
import { EASE } from "@/lib/motion";
import type { Artwork } from "@/lib/types";
import { cn } from "@/lib/utils";
import { enquiryUrl } from "@/lib/whatsapp";

/** Image at its natural aspect ratio (masonry needs real heights). */
function NaturalImage({ src, alt, priority }: { src: string; alt: string; priority: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <div className="relative aspect-[4/5] w-full">
        <ImagePlaceholder title={alt} />
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      width={1200}
      height={1500}
      priority={priority}
      sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 100vw"
      placeholder="blur"
      blurDataURL={DARK_BLUR}
      unoptimized={!canOptimize(src)}
      onError={() => setFailed(true)}
      className="img-hover block h-auto w-full"
    />
  );
}

function Tile({ work, index }: { work: Artwork; index: number }) {
  const meta = [work.medium, work.year].filter(Boolean).join("  ·  ");
  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.5 } }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.7, ease: EASE, delay: (index % 3) * 0.04 }}
      className="mb-10 break-inside-avoid sm:mb-12"
    >
      <Link
        href={`/works/${work.slug}`}
        className="group silver-glow relative block overflow-hidden bg-graphite"
        aria-label={`${work.title}${meta ? `, ${meta}` : ""}`}
      >
        <NaturalImage src={work.cover_image} alt={work.title} priority={index < 2} />
        <span
          aria-hidden
          className="absolute inset-0 flex items-end bg-gradient-to-t from-obsidian/85 via-obsidian/20 to-transparent p-6 opacity-0 transition-opacity duration-[600ms] ease-wing group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          <span className="translate-y-3 font-serif text-3xl leading-tight text-moonlight transition-transform duration-[600ms] ease-wing group-hover:translate-y-0">
            {work.title}
          </span>
        </span>
      </Link>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <div className="min-w-0">
          <h2 className="truncate font-serif text-xl text-moonlight md:sr-only">{work.title}</h2>
          {meta ? <p className="label truncate text-smoke">{meta}</p> : null}
        </div>
        <a
          href={enquiryUrl(work.title)}
          target="_blank"
          rel="noopener noreferrer"
          className="label link-draw shrink-0 text-silver hover:text-moonlight"
          aria-label={`Enquire about ${work.title} on WhatsApp (opens in a new tab)`}
        >
          Enquire
        </a>
      </div>
    </motion.article>
  );
}

export function WorksGallery({ works }: { works: Artwork[] }) {
  const mediums = useMemo(() => {
    const set = new Map<string, string>();
    works.forEach((w) => {
      const m = w.medium?.trim();
      if (m) set.set(m.toLowerCase(), m);
    });
    return Array.from(set.values()).sort((a, b) => a.localeCompare(b));
  }, [works]);

  const [filter, setFilter] = useState<string>("all");
  const shown =
    filter === "all" ? works : works.filter((w) => w.medium?.trim().toLowerCase() === filter.toLowerCase());

  return (
    <div className="flex flex-col gap-14">
      {mediums.length > 1 ? (
        <LayoutGroup>
          <div role="toolbar" aria-label="Filter by medium" className="flex flex-wrap gap-x-8 gap-y-4">
            {["all", ...mediums].map((m) => {
              const active = filter === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setFilter(m)}
                  aria-pressed={active}
                  className={cn(
                    "label relative py-2 transition-colors duration-700",
                    active ? "text-moonlight" : "text-smoke hover:text-moonlight",
                  )}
                >
                  {m === "all" ? "All works" : m}
                  {active ? (
                    <motion.span
                      layoutId="filter-underline"
                      className="absolute inset-x-0 bottom-0 h-px bg-silver"
                      transition={{ duration: 0.6, ease: EASE }}
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      ) : null}

      <p className="sr-only" aria-live="polite">
        {shown.length} {shown.length === 1 ? "work" : "works"} shown
      </p>

      <div className="columns-1 gap-8 sm:columns-2 sm:gap-10 xl:columns-3">
        <AnimatePresence mode="popLayout">
          {shown.map((w, i) => (
            <Tile key={w.id} work={w} index={i} />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
