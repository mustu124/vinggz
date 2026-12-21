"use client";

import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getLenis } from "@/components/layout/SmoothScroll";
import { ArtworkImage, DARK_BLUR } from "@/components/ui/ArtworkImage";
import { canOptimize } from "@/lib/images";
import { EASE } from "@/lib/motion";
import { useHydrated } from "@/lib/useIntro";

/**
 * Additional images in a staggered reveal. Clicking one opens a fullscreen
 * lightbox: arrow keys to move, Esc to close, swipe on touch screens.
 */
export function GalleryLightbox({ images, title }: { images: string[]; title: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState(0);
  const hydrated = useHydrated();
  const lastTrigger = useRef<HTMLButtonElement | null>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const count = images.length;

  const close = useCallback(() => {
    setIndex(null);
    lastTrigger.current?.focus();
  }, []);
  const go = useCallback(
    (delta: number) => {
      setDirection(delta);
      setIndex((i) => (i === null ? i : (i + delta + count) % count));
    },
    [count],
  );

  useEffect(() => {
    if (index === null) return;
    const lenis = getLenis();
    lenis?.stop();
    document.body.style.overflow = "hidden";
    dialog.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Tab" && dialog.current) {
        const items = Array.from(dialog.current.querySelectorAll<HTMLElement>("button"));
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      lenis?.start();
    };
  }, [index, close, go]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) go(1);
    else if (info.offset.x > 60 || info.velocity.x > 400) go(-1);
  };

  if (!count) return null;

  return (
    <>
      <motion.ul
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        variants={{ visible: { transition: { staggerChildren: 0.04 } } }}
        className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8"
      >
        {images.map((src, i) => (
          <motion.li
            key={`${src}-${i}`}
            variants={{
              hidden: { opacity: 0, y: 40 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
            }}
            className={i % 3 === 0 ? "sm:col-span-2" : i % 2 === 1 ? "sm:translate-y-16" : ""}
          >
            <button
              type="button"
              onClick={(e) => {
                lastTrigger.current = e.currentTarget;
                setDirection(0);
                setIndex(i);
              }}
              className="group relative block w-full overflow-hidden bg-graphite"
              aria-label={`Open image ${i + 1} of ${count} of ${title}`}
            >
              <div className={i % 3 === 0 ? "relative aspect-[16/10]" : "relative aspect-[4/5]"}>
                <ArtworkImage
                  src={src}
                  alt={`${title}, detail ${i + 1}`}
                  fallbackTitle={title}
                  sizes={i % 3 === 0 ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 640px) 30vw, 100vw"}
                  className="img-hover"
                />
              </div>
            </button>
          </motion.li>
        ))}
      </motion.ul>

      {hydrated
        ? createPortal(
            <AnimatePresence>
              {index !== null ? (
                <motion.div
                  ref={dialog}
                  key="lightbox"
                  role="dialog"
                  aria-modal="true"
                  aria-label={`${title}, image ${index + 1} of ${count}`}
                  tabIndex={-1}
                  className="fixed inset-0 z-[95] flex items-center justify-center bg-obsidian/95 backdrop-blur-sm outline-none"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: EASE }}
                  onClick={(e) => {
                    if (e.target === e.currentTarget) close();
                  }}
                >
                  <AnimatePresence initial={false} custom={direction} mode="popLayout">
                    <motion.div
                      key={index}
                      custom={direction}
                      className="relative h-[78vh] w-[92vw] touch-pan-y sm:w-[84vw]"
                      initial={{ opacity: 0, x: direction * 60 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: direction * -60 }}
                      transition={{ duration: 0.6, ease: EASE }}
                      drag={count > 1 ? "x" : false}
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.4}
                      onDragEnd={onDragEnd}
                    >
                      <Image
                        src={images[index]}
                        alt={`${title}, detail ${index + 1}`}
                        fill
                        sizes="92vw"
                        placeholder="blur"
                        blurDataURL={DARK_BLUR}
                        unoptimized={!canOptimize(images[index])}
                        className="pointer-events-none select-none object-contain"
                        draggable={false}
                      />
                    </motion.div>
                  </AnimatePresence>

                  <p className="label absolute left-6 top-6 text-smoke sm:left-10">
                    {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
                  </p>
                  <button
                    type="button"
                    onClick={close}
                    className="absolute right-4 top-4 flex h-12 w-12 items-center justify-center text-silver transition-colors hover:text-moonlight sm:right-8"
                    aria-label="Close (Esc)"
                  >
                    <X strokeWidth={1} className="h-6 w-6" />
                  </button>
                  {count > 1 ? (
                    <>
                      <button
                        type="button"
                        onClick={() => go(-1)}
                        className="absolute left-2 top-1/2 hidden h-14 w-14 -translate-y-1/2 items-center justify-center border border-gunmetal text-silver transition-colors hover:border-silver hover:text-moonlight sm:left-8 sm:flex"
                        aria-label="Previous image"
                      >
                        <ChevronLeft strokeWidth={1} className="h-6 w-6" />
                      </button>
                      <button
                        type="button"
                        onClick={() => go(1)}
                        className="absolute right-2 top-1/2 hidden h-14 w-14 -translate-y-1/2 items-center justify-center border border-gunmetal text-silver transition-colors hover:border-silver hover:text-moonlight sm:right-8 sm:flex"
                        aria-label="Next image"
                      >
                        <ChevronRight strokeWidth={1} className="h-6 w-6" />
                      </button>
                      <p className="label absolute bottom-6 left-1/2 -translate-x-1/2 text-smoke sm:hidden">
                        Swipe to browse
                      </p>
                    </>
                  ) : null}
                </motion.div>
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </>
  );
}
