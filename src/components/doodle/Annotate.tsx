"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { annotate } from "rough-notation";

type AnnotationType = "underline" | "box" | "circle" | "highlight" | "strike-through" | "crossed-off" | "bracket";

/**
 * rough-notation wrapper: draws a hand-drawn underline / circle / highlight
 * around its children once they scroll into view.
 * The outer span holds the annotation SVG so React never has to reconcile it.
 */
export function Annotate({
  children,
  type = "underline",
  tone = "pen",
  delay = 0,
  duration = 900,
  padding,
  strokeWidth,
  iterations,
  multiline = true,
  className,
}: {
  children: ReactNode;
  type?: AnnotationType;
  tone?: "pen" | "marker" | "ink";
  delay?: number;
  duration?: number;
  padding?: number | [number, number];
  strokeWidth?: number;
  iterations?: number;
  multiline?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const padKey = JSON.stringify(padding ?? null);

  useEffect(() => {
    const pad = JSON.parse(padKey) as number | [number, number] | null;
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const a = annotate(el, {
      type,
      multiline,
      padding: pad ?? (type === "highlight" ? [2, 4] : type === "circle" ? 8 : 4),
      strokeWidth: strokeWidth ?? (type === "highlight" ? undefined : 2),
      iterations: iterations ?? 2,
      animate: !reduce,
      animationDuration: duration,
    });
    // Colour through a CSS variable so it follows the theme. Highlights use a
    // dedicated tone that sits under the page's own ink in both themes.
    const svg = type === "highlight" ? el.previousElementSibling : el.nextElementSibling;
    const colorVar = type === "highlight" && tone === "marker" ? "--marker-hl" : `--${tone}`;
    if (svg instanceof SVGElement) svg.style.color = `var(${colorVar})`;

    // rough-notation measures with getBoundingClientRect, so an ancestor still
    // mid scale-in (bento tiles) would make the mark come out short. Wait until
    // the rendered width matches the layout width before drawing.
    let raf = 0;
    const whenSettled = (cb: () => void, t0 = performance.now()) => {
      const scaled = el.offsetWidth > 0 && Math.abs(el.getBoundingClientRect().width - el.offsetWidth) > 0.5;
      if (scaled && performance.now() - t0 < 2500) raf = requestAnimationFrame(() => whenSettled(cb, t0));
      else cb();
    };

    let timer: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          timer = setTimeout(
            () =>
              whenSettled(() => a.show()),
            reduce ? 0 : delay,
          );
          io.disconnect();
        }
      },
      { threshold: 0.85 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (timer) clearTimeout(timer);
      cancelAnimationFrame(raf);
      a.remove();
    };
  }, [type, tone, delay, duration, padKey, strokeWidth, iterations, multiline]);

  return (
    <span className={className ? `relative ${className}` : "relative"}>
      <span ref={ref}>{children}</span>
    </span>
  );
}
