"use client";

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";

/**
 * Bento cell: rises in on scroll, and a soft spotlight follows the cursor across it.
 * Pointer position is written straight to CSS variables (no React state per frame).
 */
export function BentoTile({
  children,
  className,
  delay = 0,
  spotlight = "var(--pen)",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  spotlight?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      initial={reduce ? false : { opacity: 0, y: 34, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.85, delay, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "group/tile relative isolate overflow-hidden rounded-[28px] border border-line p-6 md:p-7",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover/tile:opacity-100"
        style={{
          background: `radial-gradient(380px circle at var(--mx, 50%) var(--my, 50%), color-mix(in oklab, ${spotlight} 14%, transparent), transparent 70%)`,
        }}
      />
      {children}
    </motion.div>
  );
}
