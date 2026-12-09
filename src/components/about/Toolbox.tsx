"use client";

import { useId, useState, type CSSProperties } from "react";
import type { ToolTone } from "@/content/site";
import { cn } from "@/lib/cn";
import { Doodle } from "@/components/doodle/Doodle";

export type ToolboxTool = {
  name: string;
  /** Simple Icons path (resolved on the server, see About.tsx). */
  path: string | null;
  /** Brand colour for "card" tiles; null = too dark/light to read, use ink. */
  hex: string | null;
  tone?: ToolTone;
};

/*
  Geometry, in % of the stage width (the stage is a 100 x 80 inline-size container,
  so 1 unit = 1cqw at any size). Tile centres + tilt in degrees.
  Read off the reference at 60fps: tiles pack into the box with their tops showing,
  then burst into a loose two-row fan above it (flattened here to keep the tile short).
*/
/** Burst layout: back row of three, front row of four that overlaps it. */
const OPEN_SLOTS = [
  { x: 20, y: 10, r: -8 },
  { x: 50, y: 9.5, r: 0 },
  { x: 80, y: 11, r: 8 },
  { x: 24, y: 30, r: -14 },
  { x: 44, y: 25, r: -3 },
  { x: 80, y: 30, r: 6 },
  { x: 57, y: 37, r: 5 },
] as const;

/** Packed layout: tiles stand in the box, ~9 units sticking out above the front panel (top at y=50). */
const PACKED_SLOTS = [
  { x: 29, y: 50, r: -14 },
  { x: 40, y: 48.5, r: -5 },
  { x: 71, y: 49.5, r: 12 },
  { x: 63, y: 50.5, r: 7 },
  { x: 50, y: 49, r: 2 },
  { x: 35, y: 51.5, r: -8 },
  { x: 58, y: 51, r: -3 },
] as const;

/** Launch order per slot (the reference fires the outer tiles first, front-centre last). */
const LAUNCH_ORDER = [0, 3, 2, 1, 5, 4, 6] as const;

export const TOOLBOX_CAPACITY = OPEN_SLOTS.length;

const toneClass: Record<ToolTone, string> = {
  card: "bg-card text-ink ring-1 ring-line dark:bg-[color-mix(in_oklab,var(--card)_90%,var(--ink))]",
  pen: "bg-pen text-on-pen",
  ink: "bg-ink text-paper",
  marker: "bg-marker text-marker-ink",
};

type ToolboxProps = {
  tools: ToolboxTool[];
  /** Controlled open state. Leave undefined to let the box manage itself. */
  open?: boolean;
  /** Initial state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Label on the box while packed / unpacked. Also the button's accessible name. */
  labels?: { open: string; close: string };
  /** Hand-written nudge above the packed box; fades out once it is open. */
  hint?: string;
  className?: string;
};

/**
 * A kraft box of tool tiles. Pressing the box bursts the tiles out into a fan; pressing
 * again drops them back in. It is a disclosure button (aria-expanded) over the tile list.
 *
 * Motion lives in globals.css (`.toolbox`, `--dur-unbox`, `--ease-unbox`, `--dur-pack`…):
 * this component only flips `data-open`. With JavaScript off the box renders unpacked,
 * and prefers-reduced-motion snaps between the two layouts.
 */
export function Toolbox({
  tools,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  labels = { open: "unpack the box", close: "pack it up" },
  hint,
  className,
}: ToolboxProps) {
  const [openState, setOpenState] = useState(defaultOpen);
  const open = openProp ?? openState;
  const listId = useId();
  const items = tools.slice(0, TOOLBOX_CAPACITY);

  const toggle = () => {
    const next = !open;
    if (openProp === undefined) setOpenState(next);
    onOpenChange?.(next);
  };

  return (
    <div
      className={cn("toolbox", className)}
      data-open={open ? "true" : "false"}
      style={{ "--n": items.length } as CSSProperties}
    >
      {hint && (
        <span aria-hidden="true" className="toolbox__hint">
          <span className="toolbox__hint-text font-hand text-pen">{hint}</span>
          <Doodle name="arrowCurly" className="toolbox__hint-arrow text-pen" delay={0.6} />
        </span>
      )}

      {/* inside back wall of the box, behind the tiles */}
      <svg className="toolbox__back" viewBox="0 0 64 6" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 6 L3.5 0 L60.5 0 L64 6 Z" fill="var(--kraft-2)" />
        <path d="M3.5 0 L60.5 0" stroke="var(--kraft)" strokeWidth="0.6" />
      </svg>

      <ul id={listId} className="toolbox__tiles" aria-label="Tools in the box">
        {items.map((t, i) => {
          const packed = PACKED_SLOTS[i];
          const burst = OPEN_SLOTS[i];
          const tone = t.tone ?? "card";
          return (
            <li
              key={t.name}
              className={cn("toolbox__tile sticker-shadow", toneClass[tone])}
              style={
                {
                  "--cx": packed.x,
                  "--cy": packed.y,
                  "--cr": packed.r,
                  "--ox": burst.x,
                  "--oy": burst.y,
                  "--or": burst.r,
                  "--i": LAUNCH_ORDER[i],
                } as CSSProperties
              }
            >
              {t.path ? (
                <svg
                  viewBox="0 0 24 24"
                  className="size-[42%]"
                  fill={tone === "card" && t.hex ? t.hex : "currentColor"}
                  aria-hidden="true"
                >
                  <path d={t.path} />
                </svg>
              ) : (
                <span aria-hidden="true" className="font-display text-[4cqw] font-bold">
                  {t.name.slice(0, 2)}
                </span>
              )}
              <span className="sr-only">{t.name}</span>
            </li>
          );
        })}
      </ul>

      {/* the front panel is the control */}
      <button type="button" className="toolbox__front" aria-expanded={open} aria-controls={listId} onClick={toggle}>
        <span className="toolbox__panel">
          <span className="toolbox__label sticker-shadow">
            <span className="font-hand text-[clamp(15px,5.6cqw,22px)] leading-none text-ink">
              {open ? labels.close : labels.open}
            </span>
            <span className="sr-only">, {items.length} tools</span>
          </span>
          <span aria-hidden="true" className="toolbox__mark">
            <svg viewBox="0 0 20 14" className="h-[1.1em] w-auto" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 13V2M1.5 5.5 5 2l3.5 3.5M15 13V2m-3.5 3.5L15 2l3.5 3.5" />
            </svg>
            this side up
          </span>
        </span>
      </button>
    </div>
  );
}
