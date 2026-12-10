"use client";

import { useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Broadcast, CaretDown, Sparkle, Storefront, Wrench, type Icon } from "@phosphor-icons/react";
import { buildCategories, moreBuilds, type Build } from "@/content/site";
import { cn } from "@/lib/cn";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { WashTile, WashTileIcon, type WashTone } from "@/components/ui/WashTile";

type Category = (typeof buildCategories)[number];

/** How many builds show before "Show more" (fewer on phones, where cards stack one per row). */
const LIMIT = 6;
const LIMIT_PHONE = 4;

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
  const [expanded, setExpanded] = useState(false);
  const reduce = useReducedMotion();
  const phone = useMediaQuery("(max-width: 639px)");
  const limit = phone ? LIMIT_PHONE : LIMIT;
  const listRef = useRef<HTMLUListElement>(null);
  const filtered = cat === "All" ? moreBuilds : moreBuilds.filter((b) => b.category === cat);
  const hidden = Math.max(0, filtered.length - limit);
  const shown = expanded ? filtered : filtered.slice(0, limit);

  const toggle = () => {
    if (expanded) {
      // Collapsing removes rows above the button; bring the grid back into view if its top scrolled away.
      const el = listRef.current;
      if (el && el.getBoundingClientRect().top < 0) {
        const lenis = (window as unknown as { __lenis?: { scrollTo: (t: HTMLElement, o: object) => void } }).__lenis;
        if (lenis) lenis.scrollTo(el, { offset: -140, duration: reduce ? 0 : 0.9 });
        else el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }
    }
    setExpanded((v) => !v);
  };

  return (
    <div>
      <LayoutGroup id="builds-filter">
        <div
          role="group"
          aria-label="Filter builds by category"
          className="-mx-5 flex gap-1.5 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {buildCategories.map((c) => {
            const count = c === "All" ? moreBuilds.length : moreBuilds.filter((b) => b.category === c).length;
            const on = cat === c;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setCat(c);
                  setExpanded(false);
                }}
                className={cn(
                  "relative h-10 shrink-0 whitespace-nowrap rounded-full px-4 text-[14px] font-medium transition-colors",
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

      <motion.ul ref={listRef} id="more-builds-list" layout={!reduce} className="wash-grid mt-6 grid grid-cols-1 gap-3 sm:mt-8 sm:grid-cols-2 md:gap-4 xl:grid-cols-3">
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
                  className="flex h-full flex-col border border-line bg-card p-5 hover:border-line-strong sm:p-6"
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
                  <h4 className="mt-3 font-display text-[20px] sm:mt-4 sm:text-[22px] font-bold leading-tight tracking-tight text-(color:--tile-fg)">
                    {b.title}
                  </h4>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-(color:--tile-fg-2) sm:text-[15px]">{b.blurb}</p>
                  <p className="mt-auto pt-4 font-mono text-[12px] sm:pt-5 leading-relaxed text-(color:--tile-fg-3)">
                    {b.tags.join(", ")}
                  </p>
                </WashTile>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </motion.ul>

      {hidden > 0 && (
        <div className="mt-6 flex justify-center sm:mt-8">
          <MagneticButton
            onClick={toggle}
            aria-expanded={expanded}
            aria-controls="more-builds-list"
            className="h-12 items-center rounded-full border border-line-strong bg-card px-6 text-[15px] font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
          >
            {expanded ? "Show less" : `Show ${hidden} more`}
            <CaretDown
              size={16}
              weight="bold"
              aria-hidden="true"
              className={cn("transition-transform duration-300", expanded ? "rotate-180" : "group-hover:translate-y-0.5")}
            />
          </MagneticButton>
        </div>
      )}
    </div>
  );
}
