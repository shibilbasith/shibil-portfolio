"use client";

import type { CSSProperties, FocusEvent, PointerEvent, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type WashTone = "blue" | "violet" | "teal" | "amber";

/** Px the marbling shifts per `seed` step, so neighbouring tiles don't show the same swirl. */
const MARBLE_SEED_STEP = { x: 233, y: 157 } as const;

type WashTileProps = {
  /** Which ink floods the tile (maps to the --wash-* tokens). */
  tone?: WashTone;
  /** Renders the tile as a link. */
  href?: string;
  /** Open `href` in a new tab. */
  external?: boolean;
  /** Force the washed-in state (e.g. a selected tile), independent of hover and focus. */
  active?: boolean;
  /** Offsets the marbling so tiles of the same tone still look different. */
  seed?: number;
  className?: string;
  children: ReactNode;
};

/**
 * Card that floods with a marbled ink wash on hover or keyboard focus. The wash grows
 * from where the pointer came in and drains toward where it left. Timing, easing and
 * colours live in globals.css (`.wash-tile`, `--dur-wash-*`, `--wash-*`): this file
 * only measures the origin, so the tile still works with JavaScript off.
 *
 * Wrap a set of tiles in an element with `wash-grid` to dim the others while one is in.
 */
export function WashTile({
  tone = "blue",
  href,
  external = false,
  active = false,
  seed = 0,
  className,
  children,
}: WashTileProps) {
  const shared = {
    className: cn("wash-tile group", className),
    "data-tone": tone,
    "data-active": active ? "true" : undefined,
    style: {
      "--wash-ox": `${(seed * MARBLE_SEED_STEP.x) % 720}px`,
      "--wash-oy": `${(seed * MARBLE_SEED_STEP.y) % 480}px`,
    } as CSSProperties,
    onPointerEnter: (e: PointerEvent<HTMLElement>) => setOrigin(e.currentTarget, e.clientX, e.clientY),
    onPointerLeave: (e: PointerEvent<HTMLElement>) => setOrigin(e.currentTarget, e.clientX, e.clientY),
    // keyboard focus floods from the centre (a mouse click keeps the pointer's origin)
    onFocus: (e: FocusEvent<HTMLElement>) => {
      if (e.currentTarget.matches(":focus-visible")) setOrigin(e.currentTarget);
    },
  };

  const body = (
    <>
      <span aria-hidden="true" className="wash-tile__fill" />
      <div className="wash-tile__fg flex flex-1 flex-col">{children}</div>
    </>
  );

  if (href) {
    return (
      <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...shared}>
        {body}
        {external && <span className="sr-only"> (opens in a new tab)</span>}
      </a>
    );
  }
  return <div {...shared}>{body}</div>;
}

/** Small rounded chip for a tile's icon: tinted at rest, inverts while the wash is in. */
export function WashTileIcon({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("wash-tile__chip grid size-8 shrink-0 place-items-center rounded-full", className)}
    >
      {children}
    </span>
  );
}

/**
 * Writes the wash origin (clamped to the tile) and the radius that reaches its farthest
 * corner, in the tile's own px. getBoundingClientRect includes ancestor transforms (the
 * filter's layout animations), so client px are mapped back to layout px.
 */
function setOrigin(el: HTMLElement, clientX?: number, clientY?: number) {
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  let x = w / 2;
  let y = h / 2;
  if (clientX !== undefined && clientY !== undefined) {
    const box = el.getBoundingClientRect();
    x = clamp(((clientX - box.left) * w) / (box.width || w), 0, w);
    y = clamp(((clientY - box.top) * h) / (box.height || h), 0, h);
  }
  const r = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
  el.style.setProperty("--wash-x", `${x}px`);
  el.style.setProperty("--wash-y", `${y}px`);
  el.style.setProperty("--wash-r", `${Math.ceil(r) + 1}px`);
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}
