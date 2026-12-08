"use client";

import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "@phosphor-icons/react";
import { buildCategories, moreBuilds } from "@/content/site";
import { cn } from "@/lib/cn";

type Category = (typeof buildCategories)[number];

/** Filterable index of smaller builds. Cards re-flow with shared layout animations. */
export function MoreBuilds() {
  const [cat, setCat] = useState<Category>("All");
  const reduce = useReducedMotion();
  const shown = cat === "All" ? moreBuilds : moreBuilds.filter((b) => b.category === cat);

  return (
    <div>
      <LayoutGroup id="builds-filter">
        <div role="group" aria-label="Filter builds by category" className="flex flex-wrap gap-1.5">
          {buildCategories.map((c) => {
            const count = c === "All" ? moreBuilds.length : moreBuilds.filter((b) => b.category === c).length;
            const on = cat === c;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={on}
                onClick={() => setCat(c)}
                className={cn(
                  "relative h-10 rounded-full px-4 text-[14px] font-medium transition-colors",
                  on ? "text-paper" : "text-ink-2 hover:text-ink",
                )}
              >
                {on && (
                  <motion.span
                    layoutId="build-pill"
                    className="absolute inset-0 rounded-full bg-ink"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative">
                  {c}
                  <span className={cn("ml-1.5 font-mono text-[11px]", on ? "opacity-70" : "text-ink-3")}>{count}</span>
                </span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      <motion.ul layout={!reduce} className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4 xl:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((b) => {
            const Tag = b.href ? motion.a : motion.div;
            return (
              <motion.li
                key={b.title}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                transition={{ type: "spring", stiffness: 320, damping: 30 }}
              >
                <Tag
                  {...(b.href ? { href: b.href, target: "_blank", rel: "noopener" } : {})}
                  whileHover={reduce ? undefined : { y: -4 }}
                  transition={{ type: "spring", stiffness: 400, damping: 26 }}
                  className="group flex h-full flex-col rounded-[28px] border border-line bg-card p-6 transition-colors hover:border-line-strong"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-hand text-[19px] leading-none text-pen">{b.category}</span>
                    {b.href && (
                      <ArrowUpRight
                        size={18}
                        weight="bold"
                        className="text-ink-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                      />
                    )}
                  </div>
                  <h4 className="mt-3 font-display text-[22px] font-bold leading-tight tracking-tight text-ink">{b.title}</h4>
                  <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{b.blurb}</p>
                  <p className="mt-auto pt-5 font-mono text-[12px] leading-relaxed text-ink-3">{b.tags.join(", ")}</p>
                </Tag>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </motion.ul>
    </div>
  );
}
