"use client";

import { Children, useEffect, useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/**
 * Sticky card stack. Cards stick under the nav (CSS sticky) and, as the next card slides
 * over, the previous one is pushed back (scaled + dimmed) by a scrubbed ScrollTrigger.
 * Only on screens tall enough to show a whole card; elsewhere cards simply flow.
 */
export function ProjectStack({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const items = Children.toArray(children);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (min-height: 760px) and (prefers-reduced-motion: no-preference)", () => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-stack-card]", root);
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        const inner = card.querySelector<HTMLElement>("[data-stack-inner]");
        const dim = card.querySelector<HTMLElement>("[data-stack-dim]");
        gsap
          .timeline({
            scrollTrigger: { trigger: next, start: "top bottom", end: "top 18%", scrub: true },
          })
          .to(inner, { scale: 0.9, yPercent: -2, ease: "none" }, 0)
          .to(dim, { opacity: 0.55, ease: "none" }, 0);
      });
      ScrollTrigger.refresh();
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={ref} className="relative flex flex-col gap-6 [@media(min-width:1024px)_and_(min-height:760px)]:gap-[14vh]">
      {items.map((child, i) => (
        <div
          key={i}
          data-stack-card
          className="[@media(min-width:1024px)_and_(min-height:760px)]:sticky"
          style={{ top: `calc(92px + ${i * 18}px)` }}
        >
          <div data-stack-inner className="relative origin-top">
            {child}
            <div
              data-stack-dim
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[28px] bg-paper opacity-0"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
