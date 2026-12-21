"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";
import { Toaster } from "sonner";

/** Global client providers. reducedMotion="user" honours the OS setting everywhere. */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      {children}
      <Toaster
        position="bottom-right"
        theme="dark"
        toastOptions={{
          style: {
            background: "#111114",
            border: "1px solid #2A2A30",
            color: "#FFFFFF",
            fontFamily: "var(--font-sans)",
            fontSize: "13px",
            letterSpacing: "0.02em",
            borderRadius: "2px",
          },
        }}
      />
    </MotionConfig>
  );
}
