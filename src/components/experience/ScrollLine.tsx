"use client";

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";

/** A pen line down the left edge of the list that fills as you scroll through it. */
export function ScrollLine({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });

  return (
    <div ref={ref} className={`relative pl-8 md:pl-12 ${className ?? ""}`}>
      <span aria-hidden="true" className="absolute bottom-2 left-[9px] top-2 w-[2px] rounded-full bg-line md:left-[13px]" />
      <motion.span
        aria-hidden="true"
        style={{ scaleY: reduce ? 1 : scaleY }}
        className="absolute bottom-2 left-[9px] top-2 w-[2px] origin-top rounded-full bg-pen md:left-[13px]"
      />
      {children}
    </div>
  );
}
