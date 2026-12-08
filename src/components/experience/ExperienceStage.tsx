"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import type { Scene } from "@/lib/scenes";

const tone = { ink: "tone-ink", pen: "tone-pen", marker: "tone-marker", muted: "tone-muted" } as const;

/**
 * Sticky sketch panel for the experience list: whichever bullet sits in the
 * middle of the viewport gets its own hand-drawn scene, drawn in fresh.
 * Bullets opt in with `data-exp-point={index}`.
 */
export function ExperienceStage({ scenes }: { scenes: Scene[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);

  useEffect(() => {
    const section = ref.current?.closest("section");
    if (!section) return;
    const items = [...section.querySelectorAll<HTMLElement>("[data-exp-point]")];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = Number((e.target as HTMLElement).dataset.expPoint);
          setActive(i);
          items.forEach((el) => (el.dataset.active = String(el === e.target)));
        }
      },
      { rootMargin: "-42% 0px -48% 0px" },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const scene = scenes[active];

  return (
    <div ref={ref} aria-hidden="true" className="mt-4 rounded-[28px] border border-line bg-card p-5">
      <div className="paper-grid relative h-[clamp(150px,calc(100dvh-610px),250px)] overflow-hidden rounded-2xl border border-line bg-paper">
        <AnimatePresence mode="wait" initial={false}>
          {seen && (
            <motion.svg
              key={active}
              viewBox="0 0 320 220"
              className="scene-ink absolute inset-0 h-full w-full p-3"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, scale: reduce ? 1 : 0.97, filter: reduce ? "none" : "blur(3px)" }}
              transition={{ duration: 0.18, ease: "easeIn" }}
            >
              {scene.paths.map((p, i) => (
                <path
                  key={i}
                  d={p.d}
                  pathLength={1}
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={p.swipe ? p.width : p.fill ? Math.max(1, p.width) : p.width}
                  strokeOpacity={p.swipe ? 0.85 : p.fill ? (p.tone === "marker" ? 0.9 : 0.4) : undefined}
                  className={tone[p.tone]}
                  style={{ "--i": p.order } as CSSProperties}
                />
              ))}
              {scene.texts.map((t, i) => (
                <text
                  key={`t${i}`}
                  x={t.x}
                  y={t.y}
                  textAnchor={t.anchor}
                  fontSize={t.size}
                  fill="currentColor"
                  className={`font-hand ${tone[t.tone]}`}
                  transform={t.rotate ? `rotate(${t.rotate} ${t.x} ${t.y})` : undefined}
                  style={{ "--i": t.order } as CSSProperties}
                >
                  {t.text}
                </text>
              ))}
            </motion.svg>
          )}
        </AnimatePresence>
      </div>
      <div className="mt-4 flex items-center justify-between gap-4 px-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={active}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="font-hand text-[23px] leading-none text-pen"
          >
            {scene.caption}
          </motion.p>
        </AnimatePresence>
        <span className="shrink-0 font-mono text-[12.5px] tabular-nums text-ink-3">
          {String(active + 1).padStart(2, "0")} / {String(scenes.length).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}
