"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Transition,
} from "motion/react";
import { cn } from "@/lib/cn";

export type LiquidGlassState = "idle" | "busy" | "done";

/**
 * Motion values for the liquid-glass link. They were read off the reference recording
 * at 30 fps (1 frame ≈ 33 ms). The surface, glow and icon tint are CSS: `.liquid-glass*`
 * and the `--glass-*` and `--dur-glass-*` tokens in globals.css.
 */
export const LIQUID_GLASS_MOTION = {
  /** Body stretch and bubble split: peaks at ~170 ms (~8% overshoot), settled by ~500 ms. */
  expand: { type: "spring", stiffness: 560, damping: 29, mass: 1 },
  /** Collapse back to idle: softer, lands without overshooting past the idle width. */
  collapse: { type: "spring", stiffness: 380, damping: 32, mass: 1 },
  /** Press squish: ~8 frames down to PRESS_SCALE. */
  press: { stiffness: 520, damping: 30, mass: 1 },
  pressScale: 0.94,
  /** Hover lean: low damping, so it wobbles like a drop when the pointer leaves. */
  jelly: { stiffness: 170, damping: 11, mass: 0.6 },
  /** Max lean toward the pointer, px. */
  lean: { x: 5, y: 3 },
  /** Max stretch along the pointer axis (the other axis gives some back, so it reads as liquid). */
  stretch: 0.045,
  /** Label: blurs out fast; the new one blurs in once the body has mostly stretched (~5 frames). */
  labelOut: { duration: 0.12, ease: [0.25, 1, 0.5, 1] },
  labelIn: { duration: 0.16, delay: 0.17, ease: [0.16, 1, 0.3, 1] },
  labelBlur: 6,
  /** The bubble starts squeezed under the icon and pops out with the body. */
  bubbleFrom: { x: -36, scaleX: 0.55, scaleY: 0.8, opacity: 0 },
  bubbleFade: { duration: 0.12 },
  /** Done check: pops in. */
  check: { type: "spring", stiffness: 520, damping: 18 },
  /** Auto sequence when uncontrolled. */
  busyMs: 900,
  doneHoldMs: 1700,
} as const satisfies Record<string, unknown>;

const M = LIQUID_GLASS_MOTION;
const INSTANT: Transition = { duration: 0 };

type LiquidGlassLinkProps = {
  href: string;
  /** Filename, or `true` to keep the server's name. Omit for a plain link. */
  download?: string | boolean;
  /** Stable accessible name, e.g. "Download resume (PDF)". The visible label can change; this doesn't. */
  accessibleName: string;
  /** Visible labels for each state. */
  label: string;
  busyLabel?: string;
  doneLabel?: string;
  /** Leading icon (inherits the text colour; turns --pen while busy or done). */
  icon: ReactNode;
  /** Icons inside the bubble that splits off. */
  busyIcon: ReactNode;
  doneIcon: ReactNode;
  /** Read to screen readers when the state reaches "done". */
  doneAnnouncement?: string;
  /** Controlled state. Leave it out and the link runs idle → busy → done → idle on its own. */
  state?: LiquidGlassState;
  /** Called on activation (click, Enter). The browser still follows the link. */
  onActivate?: () => void;
  className?: string;
};

/**
 * A link drawn as a drop of liquid glass. Press it and it squishes. Activate it and the
 * body stretches while a second bubble splits off to the right. Hover with a mouse and
 * it leans toward the pointer, then wobbles back when the pointer leaves.
 *
 * It is a real `<a>`, so it works with JavaScript off and with the keyboard.
 */
export function LiquidGlassLink({
  href,
  download,
  accessibleName,
  label,
  busyLabel = label,
  doneLabel = label,
  icon,
  busyIcon,
  doneIcon,
  doneAnnouncement,
  state: controlled,
  onActivate,
  className,
}: LiquidGlassLinkProps) {
  const reduce = useReducedMotion() ?? false;
  const [inner, setInner] = useState<LiquidGlassState>("idle");
  const state = controlled ?? inner;
  const open = state !== "idle";

  // Auto sequence when uncontrolled.
  useEffect(() => {
    if (controlled || inner === "idle") return;
    const t = setTimeout(
      () => setInner(inner === "busy" ? "done" : "idle"),
      inner === "busy" ? M.busyMs : M.doneHoldMs,
    );
    return () => clearTimeout(t);
  }, [controlled, inner]);

  // Lean, stretch and press all drive the wrapper's transform on springs.
  const leanX = useMotionValue(0);
  const leanY = useMotionValue(0);
  const pull = useMotionValue(0); // 0..1: how hard the pointer pulls horizontally
  const pullY = useMotionValue(0);
  const pressed = useMotionValue(1);
  const x = useSpring(leanX, M.jelly);
  const y = useSpring(leanY, M.jelly);
  const sPull = useSpring(pull, M.jelly);
  const sPullY = useSpring(pullY, M.jelly);
  const sPress = useSpring(pressed, M.press);
  const scaleX = useTransform(() => (1 + sPull.get() * M.stretch - sPullY.get() * M.stretch * 0.5) * sPress.get());
  const scaleY = useTransform(() => (1 + sPullY.get() * M.stretch - sPull.get() * M.stretch * 0.5) * sPress.get());

  const wrapRef = useRef<HTMLSpanElement>(null);

  const onPointerMove = (e: PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !wrapRef.current) return;
    const r = wrapRef.current.getBoundingClientRect();
    const dx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2));
    const dy = clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2));
    leanX.set(dx * M.lean.x);
    leanY.set(dy * M.lean.y);
    pull.set(Math.abs(dx));
    pullY.set(Math.abs(dy));
  };
  const release = () => {
    leanX.set(0);
    leanY.set(0);
    pull.set(0);
    pullY.set(0);
    pressed.set(1);
  };

  const activate = () => {
    onActivate?.();
    if (!controlled && inner === "idle") setInner("busy");
  };

  const layoutTransition = reduce ? INSTANT : open ? M.expand : M.collapse;
  const visibleLabel = state === "busy" ? busyLabel : state === "done" ? doneLabel : label;

  return (
    <span className={cn("relative inline-flex", className)}>
      <motion.span
        ref={wrapRef}
        style={{ x, y, scaleX, scaleY }}
        onPointerMove={onPointerMove}
        onPointerLeave={release}
        onPointerDown={() => !reduce && pressed.set(M.pressScale)}
        onPointerUp={() => pressed.set(1)}
        onPointerCancel={release}
        className="inline-flex"
      >
        <motion.a
          layout
          transition={{ layout: layoutTransition }}
          href={href}
          download={download}
          onClick={activate}
          data-state={state}
          style={{ borderRadius: 999 }}
          className={cn(
            "liquid-glass inline-flex h-12 select-none items-center gap-2.5 text-[15px] font-medium",
            open ? "pl-5 pr-[5px]" : "px-5",
          )}
        >
          <span aria-hidden="true" className="liquid-glass__glow" />
          <span className="sr-only">{accessibleName}</span>

          <motion.span layout="position" aria-hidden="true" className="relative grid shrink-0 place-items-center">
            {icon}
            <span className="liquid-glass__tint absolute inset-0 grid place-items-center text-pen">{icon}</span>
          </motion.span>

          <motion.span layout="position" aria-hidden="true" className="relative whitespace-nowrap">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={visibleLabel}
                className="inline-block"
                initial={{ opacity: 0, filter: `blur(${M.labelBlur}px)` }}
                animate={{ opacity: 1, filter: "blur(0px)", transition: reduce ? INSTANT : M.labelIn }}
                exit={{ opacity: 0, filter: `blur(${M.labelBlur}px)`, transition: reduce ? INSTANT : M.labelOut }}
              >
                {visibleLabel}
              </motion.span>
            </AnimatePresence>
          </motion.span>

          <AnimatePresence initial={false}>
            {open && (
              <motion.span
                key="bubble"
                layout
                aria-hidden="true"
                className="liquid-glass__bubble"
                initial={reduce ? { opacity: 0 } : M.bubbleFrom}
                animate={{
                  x: 0,
                  scaleX: 1,
                  scaleY: 1,
                  opacity: 1,
                  transition: reduce ? INSTANT : { ...M.expand, opacity: M.bubbleFade },
                }}
                exit={{ ...(reduce ? { opacity: 0 } : M.bubbleFrom), transition: reduce ? INSTANT : { ...M.collapse, opacity: M.bubbleFade } }}
                transition={{ layout: layoutTransition }}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={state}
                    className="grid place-items-center"
                    initial={{ opacity: 0, scale: 0.4 }}
                    animate={{ opacity: 1, scale: 1, transition: reduce ? INSTANT : M.check }}
                    exit={{ opacity: 0, scale: 0.6, transition: reduce ? INSTANT : M.labelOut }}
                  >
                    {state === "done" ? doneIcon : busyIcon}
                  </motion.span>
                </AnimatePresence>
              </motion.span>
            )}
          </AnimatePresence>
        </motion.a>
      </motion.span>

      <span role="status" className="sr-only">
        {state === "done" ? doneAnnouncement : ""}
      </span>
    </span>
  );
}

function clamp(v: number) {
  return Math.max(-1, Math.min(1, v));
}
