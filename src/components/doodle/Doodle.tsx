import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { DrawOnView } from "./DrawOnView";
import { doodles, type DoodleName } from "./paths";

/**
 * A hand-drawn pen doodle that draws itself when it scrolls into view.
 * Decorative only: always aria-hidden.
 */
export function Doodle({
  name,
  className,
  delay = 0,
  duration = 0.9,
  stagger = 0.14,
  strokeWidth = 2.2,
  immediate = false,
  style,
}: {
  name: DoodleName;
  className?: string;
  delay?: number;
  duration?: number;
  stagger?: number;
  strokeWidth?: number;
  immediate?: boolean;
  style?: CSSProperties;
}) {
  const d = doodles[name];
  return (
    <DrawOnView
      as="span"
      immediate={immediate}
      threshold={0.2}
      className={cn("draw pointer-events-none inline-block", className)}
      style={
        {
          "--delay": `${delay}s`,
          "--dur": `${duration}s`,
          "--stagger": `${stagger}s`,
          ...style,
        } as CSSProperties
      }
    >
      <svg viewBox={d.vb} className="h-full w-full overflow-visible" fill="none" aria-hidden="true">
        {d.paths.map((p, i) => (
          <path
            key={i}
            d={p}
            pathLength={1}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            style={{ "--i": i } as CSSProperties}
          />
        ))}
      </svg>
    </DrawOnView>
  );
}
