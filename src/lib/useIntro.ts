"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** false during SSR and hydration, true once running in the browser. */
export function useHydrated() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}

/**
 * null until hydrated; then whether the intro loader is skipped this visit
 * (set before paint by introBootScript in the root layout).
 */
export function useIntroSeen(): boolean | null {
  const hydrated = useHydrated();
  if (!hydrated) return null;
  return document.documentElement.dataset.intro === "seen";
}

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReduce(cb: () => void) {
  const mq = window.matchMedia(REDUCE_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/**
 * Hydration-safe reduced-motion flag: false on the server and during
 * hydration, then the real OS setting (and live updates).
 * framer-motion's useReducedMotion reads it during the first client render,
 * which makes markup differ from the server and breaks hydration.
 */
export function useReducedMotionSafe(): boolean {
  return useSyncExternalStore(
    subscribeReduce,
    () => window.matchMedia(REDUCE_QUERY).matches,
    () => false,
  );
}
