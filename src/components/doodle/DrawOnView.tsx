"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * Flips `data-drawn` to true the first time the element scrolls into view.
 * CSS (`.draw`, `.sketch` in globals.css) turns that into pen strokes drawing themselves.
 */
export function DrawOnView({
  children,
  className,
  style,
  threshold = 0.4,
  immediate = false,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  threshold?: number;
  immediate?: boolean;
  as?: "div" | "span";
}) {
  const ref = useRef<HTMLElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (immediate) {
      const id = requestAnimationFrame(() => setDrawn(true));
      return () => cancelAnimationFrame(id);
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setDrawn(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [immediate, threshold]);

  return (
    <Tag
      ref={ref as never}
      className={className}
      style={style}
      data-drawn={drawn ? "true" : "false"}
    >
      {children}
    </Tag>
  );
}
