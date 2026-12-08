"use client";

import { useEffect, useRef } from "react";
import { gsap, SplitText } from "@/lib/gsap";

/**
 * The giant name. Letters rise out of a mask on load (GSAP SplitText), then react to the
 * cursor: letters near the pointer get heavier and wider through Bricolage's variable axes.
 */
export function KineticName({ first, last }: { first: string; last: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let ctx: gsap.Context | undefined;
    let cancelled = false;
    const cleanups: Array<() => void> = [];

    const BASE_W = 640;
    const BASE_WD = 84;

    document.fonts.ready.then(() => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        const lines = el.querySelectorAll<HTMLElement>("[data-line]");
        const split = SplitText.create(lines, { type: "chars", charsClass: "kn-char", mask: "chars", aria: "none" });
        const chars = split.chars as HTMLElement[];
        gsap.set(chars, { "--w": BASE_W, "--wd": BASE_WD });
        gsap.set(el, { visibility: "visible", animation: "none" });

        if (reduce) return;

        gsap.from(chars, {
          yPercent: 118,
          rotate: 9,
          transformOrigin: "0% 100%",
          duration: 1.15,
          ease: "expo.out",
          stagger: 0.045,
          delay: 0.1,
        });

        if (!finePointer) return;
        const onMove = (e: PointerEvent) => {
          for (const c of chars) {
            const r = c.getBoundingClientRect();
            const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
            const t = Math.max(0, 1 - d / 280);
            gsap.to(c, {
              "--w": BASE_W + t * 160,
              "--wd": BASE_WD + t * 16,
              duration: 0.45,
              ease: "power3.out",
              overwrite: "auto",
            });
          }
        };
        const onLeave = () =>
          gsap.to(chars, {
            "--w": BASE_W,
            "--wd": BASE_WD,
            duration: 0.9,
            ease: "elastic.out(1, 0.45)",
            overwrite: "auto",
          });
        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerleave", onLeave);
        cleanups.push(() => {
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerleave", onLeave);
        });
      }, el);
    });

    return () => {
      cancelled = true;
      cleanups.forEach((fn) => fn());
      ctx?.revert();
    };
  }, []);

  return (
    <h1
      ref={ref}
      aria-label={`${first} ${last}`}
      className="kinetic-name font-display text-[clamp(4.4rem,15.5vw,11.25rem)] font-bold leading-[0.84] tracking-[-0.035em] text-ink"
    >
      <span data-line aria-hidden="true" className="block">
        {first}
      </span>
      <span data-line aria-hidden="true" className="block pl-[0.85em]">
        {last}
      </span>
    </h1>
  );
}
