import type { CSSProperties } from "react";
import { renderSketch, type SketchSpec } from "@/lib/sketch";
import { DrawOnView } from "@/components/doodle/DrawOnView";

const toneClass = {
  ink: "tone-ink",
  pen: "tone-pen",
  marker: "tone-marker",
  muted: "tone-muted",
} as const;

/** A roughjs system sketch, generated at build time, that draws itself when scrolled into view. */
export function SketchDiagram({ spec, className }: { spec: SketchSpec; className?: string }) {
  const { paths, labels, viewBox } = renderSketch(spec);
  return (
    <DrawOnView className={`sketch ${className ?? ""}`} threshold={0.3}>
      <svg viewBox={viewBox} role="img" aria-label={spec.title} className="h-auto w-full overflow-visible">
        {paths.map((p, i) => (
          <path
            key={i}
            d={p.d}
            pathLength={1}
            className={`sk-path ${p.dashed ? "sk-dashed" : ""} ${toneClass[p.tone]}`}
            stroke="currentColor"
            strokeWidth={p.kind === "fill" ? Math.max(1, p.width) : p.width}
            strokeOpacity={p.kind === "fill" ? (p.tone === "marker" ? 0.9 : 0.4) : undefined}
            style={{ "--o": p.order } as CSSProperties}
          />
        ))}
        {labels.map((l, i) => (
          <text
            key={`t${i}`}
            x={l.x}
            y={l.y}
            textAnchor={l.anchor}
            className={`sk-label font-hand ${toneClass[l.tone]}`}
            fill="currentColor"
            fontSize={l.size}
            fontWeight={l.weight ?? 500}
            transform={l.rotate ? `rotate(${l.rotate} ${l.x} ${l.y})` : undefined}
            style={{ "--o": l.order } as CSSProperties}
          >
            {l.text}
          </text>
        ))}
      </svg>
    </DrawOnView>
  );
}
