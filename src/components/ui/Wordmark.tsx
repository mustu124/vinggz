"use client";

import { motion } from "framer-motion";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useReducedMotionSafe } from "@/lib/useIntro";

/**
 * "Vinggz" in Pinyon Script, as SVG text so it can write itself: the outline
 * stroke is drawn with a dash offset, then the fill fades in.
 */
export function Wordmark({
  animate = false,
  delay = 0,
  duration = 0.7,
  className,
  label = "Vinggz",
}: {
  animate?: boolean;
  delay?: number;
  duration?: number;
  className?: string;
  label?: string;
}) {
  const reduce = useReducedMotionSafe();
  const play = animate && !reduce;
  const DASH = 1400;

  return (
    <svg
      viewBox="0 0 320 120"
      className={cn("overflow-visible", className)}
      role="img"
      aria-label={label}
    >
      <motion.text
        x="160"
        y="78"
        textAnchor="middle"
        className="font-script"
        fontSize="88"
        stroke="currentColor"
        strokeWidth={0.9}
        strokeDasharray={DASH}
        initial={play ? { strokeDashoffset: DASH, fillOpacity: 0 } : false}
        animate={{ strokeDashoffset: 0, fillOpacity: 1 }}
        transition={{
          strokeDashoffset: { duration, delay, ease: EASE },
          fillOpacity: { duration: Math.min(0.5, duration * 0.7), delay: delay + duration * 0.6, ease: EASE },
        }}
        fill="currentColor"
        style={{ fontFamily: "var(--font-script)" }}
      >
        Vinggz
      </motion.text>
    </svg>
  );
}
