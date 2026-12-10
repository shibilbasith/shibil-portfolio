"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { Trophy } from "@phosphor-icons/react";

const tilt = [-8, 5, -3, 9];

/**
 * Four award periods hit the tile like rubber stamps, one after another.
 * Visibility is measured on the (unscaled) list: the stamps start oversized inside a
 * clipped tile, so observing them directly would never reach the threshold.
 */
export function AwardStamps({ periods }: { periods: { label: string; year: string }[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();

  return (
    <ul ref={ref} className="grid max-w-[372px] grid-cols-4 gap-2 sm:flex sm:max-w-none sm:flex-wrap sm:gap-3 md:gap-4" aria-label="Award periods">
      {periods.map((p, i) => (
        <motion.li
          key={`${p.label}-${p.year}`}
          initial={reduce ? false : { scale: 2.4, opacity: 0, rotate: tilt[i] - 25 }}
          animate={inView || reduce ? { scale: 1, opacity: 1, rotate: tilt[i] } : undefined}
          transition={{ type: "spring", stiffness: 520, damping: 22, delay: reduce ? 0 : 0.2 + i * 0.22 }}
          whileHover={{ rotate: 0, scale: 1.08 }}
          className="grid aspect-square w-full place-items-center rounded-full border-2 border-dashed border-marker-ink/70 text-marker-ink sm:size-[76px] sm:border-[2.5px] md:size-[84px]"
        >
          <span className="flex flex-col items-center leading-none">
            <Trophy weight="fill" className="size-3.5 sm:size-[17px]" />
            <span className="mt-1 font-mono text-[9px] font-bold uppercase sm:text-[10.5px]">{p.label}</span>
            <span className="font-display text-[15px] font-extrabold sm:text-[17px]">{p.year}</span>
          </span>
        </motion.li>
      ))}
    </ul>
  );
}
