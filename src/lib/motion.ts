import type { Transition, Variants } from "framer-motion";

/** The brand easing: quick, smooth settle, never bouncy. */
export const EASE: [number, number, number, number] = [0.25, 1, 0.5, 1];

/** Every animation sits in the 0.5 to 0.7s range. */
export const DURATION = {
  short: 0.5,
  base: 0.6,
  long: 0.7,
} as const;

/** Stagger between siblings. */
export const STAGGER = 0.04;

export const transition = (
  duration: number = DURATION.base,
  delay = 0,
): Transition => ({ duration, delay, ease: EASE });

/** Rise gently out of darkness. */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: transition(DURATION.base) },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: transition(DURATION.long) },
};

/** Content is uncovered by a mask sliding upward. */
export const revealMask: Variants = {
  hidden: { clipPath: "inset(100% 0% 0% 0%)", opacity: 0.4 },
  visible: {
    clipPath: "inset(0% 0% 0% 0%)",
    opacity: 1,
    transition: transition(DURATION.long),
  },
};

/** Parent that staggers its children by 0.04s. */
export const staggerContainer = (stagger = STAGGER, delayChildren = 0): Variants => ({
  hidden: {},
  visible: { transition: { staggerChildren: stagger, delayChildren } },
});

/** For SVG paths: the line draws itself. */
export const lineDraw: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: {
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: DURATION.long, ease: EASE },
      opacity: { duration: DURATION.short },
    },
  },
};

/** For hairlines: grows from the left. */
export const lineGrow: Variants = {
  hidden: { scaleX: 0, originX: 0 },
  visible: { scaleX: 1, originX: 0, transition: transition(DURATION.long) },
};

/** Shared whileInView settings. */
export const inView = {
  initial: "hidden",
  whileInView: "visible",
  viewport: { once: true, margin: "0px 0px -12% 0px" },
} as const;
