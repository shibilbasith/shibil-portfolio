"use client";

import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";

export type MarqueeLogo = { slug: string; title: string; path: string; hex: string | null };

const wrap = (min: number, max: number, v: number) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

function Item({ logo }: { logo: MarqueeLogo }) {
  return (
    <li
      className="group flex shrink-0 items-center gap-2.5 px-5 text-ink-3 transition-colors duration-300 hover:text-[var(--brand)] md:px-9"
      style={{ ["--brand" as string]: logo.hex ?? "var(--ink)" }}
    >
      <svg viewBox="0 0 24 24" className="size-7 fill-current md:size-10" aria-hidden="true">
        <path d={logo.path} />
      </svg>
      <span className="font-display text-[19px] font-semibold tracking-tight text-ink-2 md:text-[26px]">{logo.title}</span>
    </li>
  );
}

/**
 * The page's single marquee. It drifts on its own, speeds up with scroll velocity,
 * flips direction when you scroll up, and slows down under the cursor.
 */
export function LogoMarquee({ logos }: { logos: MarqueeLogo[] }) {
  const reduce = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const boost = useTransform(velocity, [0, 1000], [0, 4], { clamp: false });
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);
  const dir = useRef(1);
  const slow = useRef(1);
  const hoverTarget = useRef(false);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    const b = boost.get();
    if (b < 0) dir.current = -1;
    else if (b > 0) dir.current = 1;
    let move = dir.current * -1.6 * (delta / 1000);
    move += move * Math.abs(b);
    slow.current += ((hoverTarget.current ? 0.15 : 1) - slow.current) * 0.08;
    baseX.set(baseX.get() + move * slow.current);
  });

  if (reduce) {
    return (
      <ul className="flex flex-wrap justify-center gap-y-6 py-2" aria-label="Technologies">
        {logos.map((l) => (
          <Item key={l.slug} logo={l} />
        ))}
      </ul>
    );
  }

  return (
    <div
      className="relative overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]"
      onPointerEnter={() => (hoverTarget.current = true)}
      onPointerLeave={() => (hoverTarget.current = false)}
    >
      <motion.ul style={{ x }} className="flex w-max" aria-label="Technologies">
        {[...logos, ...logos].map((l, i) => (
          <Item key={`${l.slug}-${i}`} logo={l} />
        ))}
      </motion.ul>
    </div>
  );
}
