"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

/** Fade + rise into place the first time the element enters the viewport. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 26,
  amount = 0.3,
  onLoad = false,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  amount?: number;
  /** Animate on mount instead of on scroll (for above-the-fold content). */
  onLoad?: boolean;
}) {
  const reduce = useReducedMotion();
  const target = { opacity: 1, y: 0, filter: "blur(0px)" };
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y, filter: "blur(6px)" }}
      {...(onLoad ? { animate: target } : { whileInView: target, viewport: { once: true, amount } })}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
