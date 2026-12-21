"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { EASE } from "@/lib/motion";

/**
 * Content fades and rises on every route change (0.6s).
 *
 * Enter-only on purpose: in the App Router the old route's tree is replaced
 * before an exit animation could run, so an exit would flash the new page.
 * AnimatePresence still keys each route so the entrance replays per page.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <AnimatePresence initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
