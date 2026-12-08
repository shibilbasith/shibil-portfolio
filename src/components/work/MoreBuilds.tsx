"use client";

import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Broadcast, Sparkle, Storefront, Wrench, type Icon } from "@phosphor-icons/react";
import { buildCategories, moreBuilds, type Build } from "@/content/site";
import { cn } from "@/lib/cn";
import { WashTile, WashTileIcon, type WashTone } from "@/components/ui/WashTile";

type Category = (typeof buildCategories)[number];

/** Each category gets its own ink and icon, so the wash also tells you what kind of build it is. */
const CATEGORY_STYLE: Record<Build["category"], { tone: WashTone; icon: Icon }> = {
  AI: { tone: "violet", icon: Sparkle },
  "Real-time": { tone: "blue", icon: Broadcast },
  "Commerce & Web3": { tone: "teal", icon: Storefront },
  "Mobile & tools": { tone: "amber", icon: Wrench },
};

/** Filterable index of smaller builds. Cards re-flow with shared layout animations and flood with ink on hover. */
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

      <motion.ul layout={!reduce} className="wash-grid mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4 xl:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((b) => {
            const { tone, icon: CategoryIcon } = CATEGORY_STYLE[b.category];
            return (
              <motion.li
                key={b.title}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                transition={{ type: "spring", stiffness: 320, damping: 30 }}
              >
                <WashTile
                  tone={tone}
                  seed={moreBuilds.indexOf(b)}
                  href={b.href}
                  external={Boolean(b.href)}
                  className="flex h-full flex-col border border-line bg-card p-6 hover:border-line-strong"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2.5">
                      <WashTileIcon>
                        <CategoryIcon size={16} weight="bold" />
                      </WashTileIcon>
                      <span className="font-hand text-[19px] leading-none text-(color:--tile-accent)">{b.category}</span>
                    </span>
                    {b.href && (
                      <ArrowUpRight
                        size={18}
                        weight="bold"
                        aria-hidden="true"
                        className="text-(color:--tile-fg-3) group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    )}
                  </div>
                  <h4 className="mt-4 font-display text-[22px] font-bold leading-tight tracking-tight text-(color:--tile-fg)">
                    {b.title}
                  </h4>
                  <p className="mt-2 text-[15px] leading-relaxed text-(color:--tile-fg-2)">{b.blurb}</p>
                  <p className="mt-auto pt-5 font-mono text-[12px] leading-relaxed text-(color:--tile-fg-3)">
                    {b.tags.join(", ")}
                  </p>
                </WashTile>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </motion.ul>
    </div>
  );
}
