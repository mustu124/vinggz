"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { fadeUp, inView, revealMask, staggerContainer } from "@/lib/motion";

/** Wraps content in a once-only on-enter animation. */
export function Reveal({
  children,
  className,
  variant = "fadeUp",
  delay = 0,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  variant?: "fadeUp" | "mask";
  delay?: number;
  as?: "div" | "section" | "li" | "article";
}) {
  const M = motion[as];
  const base = variant === "mask" ? revealMask : fadeUp;
  const visible = base.visible as { transition?: object };
  const v = delay
    ? { ...base, visible: { ...visible, transition: { ...visible.transition, delay } } }
    : base;
  return (
    <M {...inView} variants={v} className={className}>
      {children}
    </M>
  );
}

/** Parent that staggers children (0.08s) as they enter. Children should use RevealItem. */
export function RevealGroup({
  children,
  className,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "ul" | "ol" | "section" | "dl";
}) {
  const M = motion[as];
  return (
    <M {...inView} variants={staggerContainer(0.08)} className={className}>
      {children}
    </M>
  );
}

export function RevealItem({
  children,
  className,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "li" | "article";
}) {
  const M = motion[as];
  return (
    <M variants={fadeUp} className={className}>
      {children}
    </M>
  );
}
