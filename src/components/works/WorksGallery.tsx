"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { DARK_BLUR, ImagePlaceholder } from "@/components/ui/ArtworkImage";
import { canOptimize } from "@/lib/images";
import { EASE } from "@/lib/motion";
import type { Artwork } from "@/lib/types";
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
      sizes="(min-width: 1536px) 25vw, (min-width: 1024px) 33vw, 50vw"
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
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -6% 0px" }}
      transition={{ duration: 0.6, ease: EASE, delay: (index % 4) * 0.04 }}
      className="group relative mb-3 break-inside-avoid sm:mb-4"
    >
      <Link
        href={`/works/${work.slug}`}
        className="relative block overflow-hidden bg-graphite"
        aria-label={`${work.title}${meta ? `, ${meta}` : ""}`}
      >
        <NaturalImage src={work.cover_image} alt={work.title} priority={index < 4} />
        {/* Caption: always on touch screens, on hover or focus with a pointer */}
        <span
          aria-hidden
          className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-obsidian/90 via-obsidian/10 to-transparent p-4 transition-opacity duration-500 ease-wing sm:p-5 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:opacity-100"
        >
          <span className="font-serif text-lg leading-tight text-moonlight sm:text-2xl">{work.title}</span>
          {meta ? <span className="label mt-2 hidden text-silver sm:block">{meta}</span> : null}
        </span>
      </Link>
      <a
        href={enquiryUrl(work.title)}
        target="_blank"
        rel="noopener noreferrer"
        className="label absolute right-3 top-3 border border-silver/40 bg-obsidian/70 px-3 py-2 text-moonlight backdrop-blur-sm transition-opacity duration-500 hover:border-moonlight focus-visible:opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:opacity-100"
        aria-label={`Enquire about ${work.title} on WhatsApp (opens in a new tab)`}
      >
        Enquire
      </a>
    </motion.article>
  );
}

/** Every work in one collage: a tight masonry of images at their natural shape. */
export function WorksGallery({ works }: { works: Artwork[] }) {
  return (
    <div className="columns-2 gap-3 sm:gap-4 lg:columns-3 2xl:columns-4">
      {works.map((w, i) => (
        <Tile key={w.id} work={w} index={i} />
      ))}
    </div>
  );
}
