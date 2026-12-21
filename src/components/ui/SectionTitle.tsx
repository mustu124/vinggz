"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { fadeUp, inView, staggerContainer } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Label + serif heading + optional italic/script accent. */
export function SectionTitle({
  label,
  title,
  accent,
  align = "left",
  as: Heading = "h2",
  className,
  children,
}: {
  label?: string;
  title: ReactNode;
  accent?: string;
  align?: "left" | "center";
  as?: "h1" | "h2" | "h3";
  className?: string;
  children?: ReactNode;
}) {
  const MotionHeading = motion[Heading];
  return (
    <motion.div
      {...inView}
      variants={staggerContainer(0.08)}
      className={cn(
        "flex flex-col gap-5",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      {label ? (
        <motion.p variants={fadeUp} className="label text-smoke">
          {label}
        </motion.p>
      ) : null}
      <MotionHeading
        variants={fadeUp}
        className="font-serif text-4xl font-normal leading-[1.05] text-moonlight sm:text-5xl lg:text-6xl"
      >
        {title}
        {accent ? (
          <>
            {" "}
            <span className="font-script text-[1.1em] font-normal text-silver">{accent}</span>
          </>
        ) : null}
      </MotionHeading>
      {children ? (
        <motion.div variants={fadeUp} className="max-w-xl text-lg leading-relaxed text-smoke">
          {children}
        </motion.div>
      ) : null}
    </motion.div>
  );
}
