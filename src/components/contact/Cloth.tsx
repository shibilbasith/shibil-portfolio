"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { mountCloth } from "@/lib/cloth";
import { useMediaQuery } from "@/lib/useMediaQuery";

/**
 * A tartan sheet pegged to a clothesline on the right of the contact section.
 * Drag to tug it, right-drag (or shift-drag) to cut it, R to rehang.
 * The canvas spans the whole section behind the text, so torn pieces can fall
 * past the headline; pointer events are read off the section itself.
 * Desktop only (lg+): there's no room beside the headline on smaller screens.
 */
export function Cloth() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const simRef = useRef<ReturnType<typeof mountCloth> | null>(null);
  const [torn, setTorn] = useState(false);
  const wide = useMediaQuery("(min-width: 1024px)");
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const anchor = anchorRef.current;
    const surface = canvas?.parentElement;
    if (!wide || !canvas || !anchor || !surface) return;

    const sim = mountCloth({ canvas, anchor, surface, wind: !reduce, onTear: () => setTorn(true) });
    simRef.current = sim;

    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "r" || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as Element | null)?.closest?.("input,textarea,select,[contenteditable]")) return;
      // only when the cloth is actually on screen
      const r = surface.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      sim.rehang();
      setTorn(false);
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      sim.destroy();
      simRef.current = null;
    };
  }, [wide, reduce]);

  const rehang = () => {
    simRef.current?.rehang();
    setTorn(false);
  };

  return (
    <>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 hidden lg:block" />
      {/* the box the cloth hangs in: top edge is the line, width × height sets the grid */}
      <div
        ref={anchorRef}
        className="pointer-events-none absolute right-10 top-[17rem] hidden aspect-[8/5] w-[min(36%,480px)] lg:block"
      >
        <div className="pointer-events-auto absolute -top-11 right-0 flex items-center gap-2 font-hand text-[21px] leading-none text-pen">
          <AnimatePresence mode="wait" initial={false}>
            {torn ? (
              <motion.button
                key="rehang"
                type="button"
                onClick={rehang}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="rounded-full px-1 underline decoration-dashed underline-offset-4 hover:text-pen-ink"
              >
                oops. rehang it (R)
              </motion.button>
            ) : (
              <motion.span
                key="hint"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="select-none"
              >
                give it a tug · right-drag to cut
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}
