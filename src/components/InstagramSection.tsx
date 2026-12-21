"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { DARK_BLUR } from "@/components/ui/ArtworkImage";
import { InstagramGlyph } from "@/components/ui/icons";
import { EASE, inView, staggerContainer } from "@/lib/motion";
import type { InstagramPost } from "@/lib/types";
import { canOptimize } from "@/lib/images";
import { cn } from "@/lib/utils";

const tile = {
  hidden: { opacity: 0, y: 24, scale: 0.98 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease: EASE } },
};

/**
 * Manually curated Instagram posts (no Graph API). The admin adds image,
 * caption and post link; this grid only displays them.
 * `limit` lets the homepage show only the latest few.
 */
export function InstagramSection({
  posts,
  limit,
  profileUrl,
  handle,
  className,
}: {
  posts: InstagramPost[];
  limit?: number;
  profileUrl: string;
  handle: string;
  className?: string;
}) {
  const shown = typeof limit === "number" ? posts.slice(0, limit) : posts;

  if (!shown.length) {
    return (
      <div
        className={cn(
          "flex flex-col items-center gap-6 border border-gunmetal bg-graphite/50 px-6 py-20 text-center",
          className,
        )}
      >
        <InstagramGlyph className="h-6 w-6 text-silver" />
        <p className="font-serif text-3xl italic text-moonlight">New posts coming soon</p>
        {profileUrl ? (
          <Button href={profileUrl} variant="text-link">
            {handle ? `Follow @${handle}` : "Follow on Instagram"}
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <motion.ul
      {...inView}
      variants={staggerContainer(0.08)}
      className={cn("grid grid-cols-2 gap-px bg-gunmetal md:grid-cols-3", className)}
    >
      {shown.map((post) => {
        const alt = post.caption?.trim() || "Instagram post from the studio";
        const inner = (
          <>
            <Image
              src={post.image_url}
              alt={alt}
              fill
              sizes="(min-width: 768px) 33vw, 50vw"
              placeholder="blur"
              blurDataURL={DARK_BLUR}
              unoptimized={!canOptimize(post.image_url)}
              className="img-hover object-cover"
            />
            <span
              aria-hidden
              className="absolute inset-0 flex flex-col justify-between bg-obsidian/0 p-5 opacity-0 transition-[opacity,background-color] duration-[600ms] ease-wing group-hover:bg-obsidian/75 group-hover:opacity-100 group-focus-visible:bg-obsidian/75 group-focus-visible:opacity-100"
            >
              <InstagramGlyph className="h-4 w-4 self-end text-silver" />
              {post.caption ? (
                <span className="line-clamp-4 font-serif text-lg italic leading-snug text-moonlight">
                  {post.caption}
                </span>
              ) : null}
            </span>
          </>
        );
        return (
          <motion.li key={post.id} variants={tile} className="relative aspect-square bg-obsidian">
            {post.post_url ? (
              <a
                href={post.post_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${alt} (opens Instagram in a new tab)`}
                className="group absolute inset-0 block overflow-hidden"
              >
                {inner}
              </a>
            ) : (
              <div className="group absolute inset-0 overflow-hidden">{inner}</div>
            )}
          </motion.li>
        );
      })}
    </motion.ul>
  );
}
