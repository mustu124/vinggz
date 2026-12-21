"use client";

import { motion } from "framer-motion";
import { EASE, inView } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { SMALL_FEATHER } from "./Wing";

/** Hairline with a small feather in the centre. Lines and feather draw on scroll. */
export function Divider({ className }: { className?: string }) {
  const line = {
    hidden: { scaleX: 0 },
    visible: { scaleX: 1, transition: { duration: 0.7, ease: EASE } },
  };
  const draw = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: { duration: 0.7, ease: EASE, delay: 0.1 },
    },
  };
  return (
    <motion.div
      {...inView}
      role="separator"
      className={cn("flex w-full items-center gap-5 text-silver", className)}
    >
      <motion.span
        variants={line}
        style={{ originX: 1 }}
        className="h-px flex-1 bg-gradient-to-r from-transparent to-gunmetal"
      />
      <svg viewBox="0 0 64 16" className="h-4 w-14 shrink-0" aria-hidden fill="none">
        <motion.path variants={draw} d={SMALL_FEATHER.vane} stroke="currentColor" strokeWidth={0.8} />
        <motion.path variants={draw} d={SMALL_FEATHER.shaft} stroke="currentColor" strokeWidth={0.6} />
        <motion.path variants={draw} d={SMALL_FEATHER.barbs} stroke="currentColor" strokeWidth={0.6} />
      </svg>
      <motion.span
        variants={line}
        style={{ originX: 0 }}
        className="h-px flex-1 bg-gradient-to-l from-transparent to-gunmetal"
      />
    </motion.div>
  );
}
