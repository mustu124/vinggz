"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { canOptimize } from "@/lib/images";
import { EASE } from "@/lib/motion";
import type { PressKind, PressMention } from "@/lib/types";
import { cn, yearOf } from "@/lib/utils";

const TABS: { key: "all" | PressKind; label: string }[] = [
  { key: "all", label: "All" },
  { key: "press", label: "Press" },
  { key: "exhibition", label: "Exhibitions" },
  { key: "award", label: "Awards" },
  { key: "feature", label: "Features" },
];

const KIND_LABEL: Record<PressKind, string> = {
  press: "Press",
  exhibition: "Exhibition",
  award: "Award",
  feature: "Feature",
};

function formatDate(d: string | null) {
  if (!d) return "";
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

function Logo({ src, alt }: { src: string; alt: string }) {
  return (
    <span className="relative hidden h-10 w-24 shrink-0 sm:block">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="96px"
        unoptimized={!canOptimize(src)}
        className="object-contain opacity-60 grayscale transition-[filter,opacity] duration-[600ms] ease-wing group-hover:opacity-100 group-hover:brightness-0 group-hover:invert"
      />
    </span>
  );
}

/** The "Latest" block: most recent entry in a large serif card with a silver glow. */
export function LatestCard({ item }: { item: PressMention }) {
  const body = (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-px bg-[radial-gradient(60%_120%_at_0%_0%,rgba(201,204,211,0.14),transparent_70%)]"
      />
      <div className="relative flex flex-col gap-6">
        <p className="label text-silver">
          Latest  ·  {KIND_LABEL[item.kind]}
          {item.published_on ? `  ·  ${formatDate(item.published_on)}` : ""}
        </p>
        <p className="max-w-3xl font-serif text-4xl leading-tight text-moonlight sm:text-5xl">{item.title}</p>
        <div className="flex items-center justify-between gap-6">
          {item.outlet ? <p className="font-serif text-xl italic text-smoke">{item.outlet}</p> : <span />}
          {item.url ? (
            <ArrowUpRight
              aria-hidden
              strokeWidth={1}
              className="h-8 w-8 text-silver transition-transform duration-700 ease-wing group-hover:-translate-y-1 group-hover:translate-x-1"
            />
          ) : null}
        </div>
      </div>
    </>
  );
  const cls =
    "group relative block overflow-hidden border border-silver/30 bg-graphite p-8 shadow-[0_0_80px_-30px_rgba(201,204,211,0.35)] transition-[border-color,box-shadow] duration-[600ms] ease-wing hover:border-silver/60 hover:shadow-[0_0_90px_-20px_rgba(201,204,211,0.45)] sm:p-12";
  return item.url ? (
    <a href={item.url} target="_blank" rel="noopener noreferrer" className={cls}>
      {body}
    </a>
  ) : (
    <div className={cls}>{body}</div>
  );
}

function Row({ item, index }: { item: PressMention; index: number }) {
  const inner = (
    <span className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 py-8 sm:grid-cols-[7rem_1fr_auto_auto]">
      <span className="label col-span-2 text-smoke sm:col-span-1">
        {yearOf(item.published_on) || KIND_LABEL[item.kind]}
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        <span className="font-serif text-2xl leading-snug text-moonlight transition-colors duration-700 group-hover:text-silver sm:text-3xl">
          {item.title}
        </span>
        <span className="font-serif text-lg italic text-smoke">
          {[item.outlet, KIND_LABEL[item.kind]].filter(Boolean).join("  ·  ")}
        </span>
      </span>
      {item.logo_image ? <Logo src={item.logo_image} alt={item.outlet || item.title} /> : <span className="hidden sm:block" />}
      <ArrowUpRight
        aria-hidden
        strokeWidth={1}
        className={cn(
          "h-6 w-6 transition-transform duration-700 ease-wing",
          item.url ? "text-smoke group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-moonlight" : "opacity-0",
        )}
      />
    </span>
  );
  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.5 } }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.6, ease: EASE, delay: Math.min(index, 6) * 0.04 }}
      className="relative"
    >
      {/* Hairline that draws across the top */}
      <motion.span
        aria-hidden
        className="absolute inset-x-0 top-0 h-px origin-left bg-gunmetal"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: EASE, delay: Math.min(index, 6) * 0.04 }}
      />
      {item.url ? (
        <a href={item.url} target="_blank" rel="noopener noreferrer" className="group block">
          {inner}
        </a>
      ) : (
        <div className="group">{inner}</div>
      )}
    </motion.li>
  );
}

/** Tabs (no reload, animated underline) and the list of entries. */
export function PressSection({ items }: { items: PressMention[] }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("all");
  const shown = tab === "all" ? items : items.filter((i) => i.kind === tab);

  return (
    <div className="flex flex-col gap-10">
      <LayoutGroup>
        <div role="tablist" aria-label="Filter entries" className="flex flex-wrap gap-x-8 gap-y-3 border-b border-gunmetal">
          {TABS.map((t) => {
            const active = tab === t.key;
            const n = t.key === "all" ? items.length : items.filter((i) => i.kind === t.key).length;
            return (
              <button
                key={t.key}
                role="tab"
                type="button"
                aria-selected={active}
                aria-controls="press-list"
                onClick={() => setTab(t.key)}
                className={cn(
                  "label relative pb-4 pt-2 transition-colors duration-700",
                  active ? "text-moonlight" : "text-smoke hover:text-moonlight",
                )}
              >
                {t.label}
                <span className="ml-2 text-smoke">{n}</span>
                {active ? (
                  <motion.span
                    layoutId="press-tab-underline"
                    className="absolute inset-x-0 -bottom-px h-px bg-silver"
                    transition={{ duration: 0.6, ease: EASE }}
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      <div id="press-list" role="tabpanel" aria-live="polite">
        {shown.length ? (
          <ul className="border-b border-gunmetal">
            <AnimatePresence mode="popLayout" initial={false}>
              {shown.map((item, i) => (
                <Row key={item.id} item={item} index={i} />
              ))}
            </AnimatePresence>
          </ul>
        ) : (
          <p className="py-16 text-center font-serif text-2xl italic text-smoke">Nothing listed here yet.</p>
        )}
      </div>
    </div>
  );
}
