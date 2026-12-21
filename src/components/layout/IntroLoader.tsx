"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Wordmark } from "@/components/ui/Wordmark";
import { SMALL_FEATHER } from "@/components/ui/Wing";
import { EASE } from "@/lib/motion";
import { useIntroSeen } from "@/lib/useIntro";
import { getLenis } from "./SmoothScroll";

export const INTRO_KEY = "vinggz-intro-seen";

/**
 * First visit per session: a hairline feather draws itself, the wordmark
 * writes itself, then the screen lifts away (about 1.1s in total).
 *
 * The overlay is server-rendered so the site never flashes before it. An
 * inline script in <head> marks <html data-intro="seen"> for returning
 * visitors and reduced-motion users, and CSS hides the overlay instantly.
 */
export function IntroLoader() {
  const seen = useIntroSeen();
  const [done, setDone] = useState(false);
  const visible = seen !== true && !done;

  useEffect(() => {
    if (seen !== false) return;
    getLenis()?.stop();
    document.documentElement.style.overflow = "hidden";
    const timer = window.setTimeout(() => {
      try {
        sessionStorage.setItem(INTRO_KEY, "1");
      } catch {
        /* storage blocked: loader simply shows again next time */
      }
      setDone(true);
    }, 800);
    return () => window.clearTimeout(timer);
  }, [seen]);

  return (
    <AnimatePresence
      onExitComplete={() => {
        document.documentElement.dataset.intro = "seen";
        document.documentElement.style.overflow = "";
        getLenis()?.start();
      }}
    >
      {visible ? (
        <motion.div
          key="intro"
          data-intro-loader
          aria-hidden
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-obsidian"
          exit={{ y: "-100%", transition: { duration: 0.35, ease: EASE } }}
        >
          <svg viewBox="0 0 64 16" className="h-10 w-40 text-silver" fill="none">
            {[SMALL_FEATHER.vane, SMALL_FEATHER.shaft, SMALL_FEATHER.barbs].map((d, i) => (
              <motion.path
                key={i}
                d={d}
                stroke="currentColor"
                strokeWidth={i === 0 ? 0.5 : 0.4}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{
                  pathLength: { duration: 0.45, ease: EASE, delay: i * 0.03 },
                  opacity: { duration: 0.15, delay: i * 0.03 },
                }}
              />
            ))}
          </svg>
          <Wordmark animate delay={0.2} duration={0.5} className="mt-6 w-56 text-moonlight sm:w-72" />
          <motion.span
            className="mt-6 h-px w-24 origin-left bg-silver/50"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.75, ease: EASE }}
          />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/** Runs before paint: skip the intro for returning visitors or reduced motion. */
export const introBootScript = `(function(){try{var d=document.documentElement;if(sessionStorage.getItem("${INTRO_KEY}")||window.matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.intro="seen"}}catch(e){document.documentElement.dataset.intro="seen"}})();`;
