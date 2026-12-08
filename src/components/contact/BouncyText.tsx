"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";

/**
 * Big contact headline. Words rise out of a mask on scroll; each letter hops
 * and turns pen-blue when the cursor passes over it.
 */
export function BouncyText({ lines, className }: { lines: string[]; className?: string }) {
  const reduce = useReducedMotion();
  let w = 0;
  return (
    <motion.h2
      aria-label={lines.join(" ")}
      className={cn("font-display font-bold", className)}
      initial={reduce ? false : "hidden"}
      whileInView="shown"
      viewport={{ once: true, amount: 0.5 }}
    >
      {lines.map((line, li) => (
        <span key={li} aria-hidden="true" className="block">
          {line.split(" ").map((word, wi, arr) => {
            const i = w++;
            return (
              <span key={wi} className="inline-block whitespace-nowrap">
                <span className="inline-block overflow-hidden pb-[0.06em] align-bottom">
                  <motion.span
                    className="inline-block"
                    variants={{
                      hidden: { y: "110%" },
                      shown: { y: "0%", transition: { duration: 1, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] } },
                    }}
                  >
                    {word.split("").map((ch, ci) => (
                      <motion.span
                        key={ci}
                        className="inline-block"
                        whileHover={reduce ? undefined : { y: "-0.14em", rotate: ci % 2 ? 6 : -6, color: "var(--pen)" }}
                        transition={{ type: "spring", stiffness: 500, damping: 12 }}
                      >
                        {ch}
                      </motion.span>
                    ))}
                  </motion.span>
                </span>
                {wi < arr.length - 1 ? " " : null}
              </span>
            );
          })}
        </span>
      ))}
    </motion.h2>
  );
}
