"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { getStroke } from "perfect-freehand";
import { useUI } from "@/components/providers/UIProvider";

type Stroke = { id: number; d: string; color: "pen" | "marker" };

const INK_LIFETIME = 3600;

/** Turns perfect-freehand's outline points into a smooth closed SVG path. */
function outlineToPath(points: number[][]) {
  if (points.length < 4) return "";
  const avg = (a: number, b: number) => (a + b) / 2;
  let d = `M${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)} Q`;
  for (let i = 0; i < points.length; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[(i + 1) % points.length];
    d += `${x0.toFixed(1)} ${y0.toFixed(1)} ${avg(x0, x1).toFixed(1)} ${avg(y0, y1).toFixed(1)} `;
  }
  return d + "Z";
}

const strokeOptions = {
  size: 7,
  thinning: 0.6,
  smoothing: 0.55,
  streamline: 0.45,
  simulatePressure: true,
  start: { taper: 14 },
  end: { taper: 22 },
};

/**
 * Doodle mode: a full-screen layer where visitors can scribble with a pen.
 * Ink evaporates after a few seconds. Esc or the nav pen button exits.
 */
export function DoodleMode() {
  const { doodling, setDoodling } = useUI();
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [color, setColor] = useState<"pen" | "marker">("pen");
  const live = useRef<SVGPathElement>(null);
  const points = useRef<number[][]>([]);
  const drawing = useRef(false);
  const nextId = useRef(1);

  useEffect(() => {
    if (!doodling) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDoodling(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [doodling, setDoodling]);

  const renderLive = () => {
    if (live.current) live.current.setAttribute("d", outlineToPath(getStroke(points.current, strokeOptions)));
  };

  const onDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    points.current = [[e.clientX, e.clientY, e.pressure || 0.5]];
    renderLive();
  };

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drawing.current) return;
    const coalesced = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent];
    for (const c of coalesced) points.current.push([c.clientX, c.clientY, c.pressure || 0.5]);
    renderLive();
  };

  const finish = useCallback(() => {
    if (!drawing.current) return;
    drawing.current = false;
    const d = outlineToPath(getStroke(points.current, { ...strokeOptions, last: true }));
    points.current = [];
    live.current?.setAttribute("d", "");
    if (!d) return;
    const id = nextId.current++;
    setStrokes((s) => [...s, { id, d, color }]);
    window.setTimeout(() => setStrokes((s) => s.filter((st) => st.id !== id)), INK_LIFETIME);
  }, [color]);

  return (
    <AnimatePresence>
      {doodling && (
        <motion.div
          key="doodle-layer"
          className="fixed inset-0 z-[60]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <svg
            className="absolute inset-0 h-full w-full touch-none"
            style={{ cursor: "crosshair" }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={finish}
            onPointerCancel={finish}
            aria-label="Doodle canvas"
            role="img"
          >
            <AnimatePresence>
              {strokes.map((s) => (
                <motion.path
                  key={s.id}
                  d={s.d}
                  style={{ fill: `var(--${s.color})`, opacity: s.color === "marker" ? 0.75 : 1 }}
                  initial={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.6 } }}
                />
              ))}
            </AnimatePresence>
            <path ref={live} style={{ fill: `var(--${color})`, opacity: color === "marker" ? 0.75 : 1 }} />
          </svg>

          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            className="pointer-events-auto absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-line bg-card py-1.5 pl-5 pr-1.5 shadow-[0_18px_40px_-18px_rgb(var(--shadow)/0.45)]"
          >
            <span className="font-hand text-[22px] leading-none text-ink">draw anywhere, ink fades</span>
            <div className="ml-1 flex items-center gap-1" role="group" aria-label="Ink colour">
              {(["pen", "marker"] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-pressed={color === c}
                  aria-label={c === "pen" ? "Blue pen" : "Highlighter"}
                  className="grid size-9 place-items-center rounded-full transition-transform hover:scale-110"
                >
                  <span
                    className="size-5 rounded-full ring-2 ring-offset-2 ring-offset-card"
                    style={{
                      background: `var(--${c})`,
                      ["--tw-ring-color" as string]: color === c ? "var(--ink)" : "transparent",
                    }}
                  />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setDoodling(false)}
              className="h-9 rounded-full bg-ink px-4 text-[13.5px] font-medium text-paper active:scale-[0.97]"
            >
              Done <span className="ml-1 font-mono text-[11px] opacity-60">esc</span>
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
