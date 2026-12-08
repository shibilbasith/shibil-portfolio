import rough from "roughjs";
import type { Options } from "roughjs/bin/core";

/**
 * Tiny diagram DSL rendered to hand-drawn SVG paths with roughjs.
 * Runs at build time (server component), so no roughjs code ships to the browser.
 */

export type Shape = "box" | "pill" | "ellipse" | "cyl" | "diamond" | "doc" | "person" | "region";
export type Tone = "ink" | "pen" | "marker" | "muted";

export type SketchNode = {
  id: string;
  shape: Shape;
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
  sub?: string;
  fill?: "pen" | "marker";
  labelAt?: "center" | "top" | "below";
};

export type SketchEdge = {
  from: string;
  to: string;
  bend?: number;
  label?: string;
  lx?: number;
  ly?: number;
  dashed?: boolean;
  both?: boolean;
  head?: boolean;
};

export type SketchText = {
  x: number;
  y: number;
  text: string;
  size?: number;
  tone?: Tone;
  anchor?: "start" | "middle" | "end";
  rotate?: number;
  after?: string;
};

export type SketchSpec = {
  title: string;
  seed: number;
  size: [number, number];
  nodes: SketchNode[];
  edges: SketchEdge[];
  texts?: SketchText[];
};

export type SketchPath = {
  d: string;
  kind: "stroke" | "fill";
  tone: Tone;
  width: number;
  order: number;
  dashed?: boolean;
};

export type SketchLabel = {
  x: number;
  y: number;
  text: string;
  size: number;
  tone: Tone;
  anchor: "start" | "middle" | "end";
  order: number;
  rotate?: number;
  weight?: number;
};

const gen = rough.generator();

type Pt = [number, number];

function center(n: SketchNode): Pt {
  return [n.x + n.w / 2, n.y + n.h / 2];
}

/** Point where a ray from the node centre towards `toward` leaves the node outline. */
function boundary(n: SketchNode, toward: Pt, pad = 7): Pt {
  const [cx, cy] = center(n);
  const dx = toward[0] - cx;
  const dy = toward[1] - cy;
  const hw = n.w / 2;
  const hh = n.h / 2;
  if (dx === 0 && dy === 0) return [cx, cy];
  let t: number;
  if (n.shape === "ellipse") {
    t = 1 / Math.sqrt((dx / hw) ** 2 + (dy / hh) ** 2);
  } else if (n.shape === "diamond") {
    t = 1 / (Math.abs(dx) / hw + Math.abs(dy) / hh);
  } else {
    t = Math.min(dx === 0 ? Infinity : hw / Math.abs(dx), dy === 0 ? Infinity : hh / Math.abs(dy));
  }
  const len = Math.hypot(dx, dy);
  const k = t + pad / len;
  return [cx + dx * k, cy + dy * k];
}

function roundedRect(x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, h / 2, w / 2);
  return `M${x + rr} ${y} L${x + w - rr} ${y} Q${x + w} ${y} ${x + w} ${y + rr} L${x + w} ${y + h - rr} Q${x + w} ${y + h} ${x + w - rr} ${y + h} L${x + rr} ${y + h} Q${x} ${y + h} ${x} ${y + h - rr} L${x} ${y + rr} Q${x} ${y} ${x + rr} ${y} Z`;
}

export function renderSketch(spec: SketchSpec) {
  const paths: SketchPath[] = [];
  const labels: SketchLabel[] = [];
  let seed = spec.seed * 101;
  const nextSeed = () => (seed = (seed * 48271) % 2147483647);

  const push = (
    drawables: ReturnType<typeof gen.rectangle>[],
    order: number,
    tone: Tone,
    fillTone: Tone = "pen",
    dashed = false,
  ) => {
    for (const dr of drawables) {
      for (const p of gen.toPaths(dr)) {
        const isFill = p.stroke === "F";
        if (p.stroke === "none") continue;
        paths.push({
          d: p.d,
          kind: isFill ? "fill" : "stroke",
          tone: isFill ? fillTone : tone,
          width: p.strokeWidth,
          order: isFill ? order + 0.6 : order,
          dashed,
        });
      }
    }
  };

  const base = (extra: Options = {}): Options => ({
    stroke: "S",
    strokeWidth: 1.6,
    roughness: 1.15,
    bowing: 1.1,
    seed: nextSeed(),
    ...extra,
  });

  const fillOpts = (fill?: "pen" | "marker"): Options =>
    fill
      ? {
          fill: "F",
          fillStyle: "hachure",
          hachureGap: fill === "marker" ? 4.5 : 7,
          hachureAngle: -38,
          fillWeight: fill === "marker" ? 2.6 : 1.1,
        }
      : {};

  const order = new Map<string, number>();

  spec.nodes.forEach((n, i) => {
    const o = i * 1.6;
    order.set(n.id, o);
    const { x, y, w, h } = n;
    const [cx, cy] = center(n);
    const f = fillOpts(n.fill);
    const fillTone: Tone = n.fill === "marker" ? "marker" : "pen";
    const ds: ReturnType<typeof gen.rectangle>[] = [];

    switch (n.shape) {
      case "box":
        ds.push(gen.rectangle(x, y, w, h, base(f)));
        break;
      case "pill":
        ds.push(gen.path(roundedRect(x, y, w, h, h / 2), base(f)));
        break;
      case "region":
        ds.push(gen.path(roundedRect(x, y, w, h, 22), base({ roughness: 1.4, strokeWidth: 1.4 })));
        break;
      case "ellipse":
        ds.push(gen.ellipse(cx, cy, w, h, base(f)));
        break;
      case "diamond":
        ds.push(gen.polygon([[cx, y], [x + w, cy], [cx, y + h], [x, cy]], base(f)));
        break;
      case "doc": {
        const k = Math.min(18, w * 0.25);
        ds.push(gen.polygon([[x, y], [x + w - k, y], [x + w, y + k], [x + w, y + h], [x, y + h]], base(f)));
        ds.push(gen.linearPath([[x + w - k, y], [x + w - k, y + k], [x + w, y + k]], base({ roughness: 0.8 })));
        for (let r = 0; r < 3; r++) {
          const ly = y + h * 0.42 + r * 12;
          ds.push(gen.line(x + 12, ly, x + w - (r === 2 ? 30 : 14), ly, base({ roughness: 0.7, strokeWidth: 1.2 })));
        }
        break;
      }
      case "cyl": {
        const ry = Math.min(14, h * 0.16);
        ds.push(gen.ellipse(cx, y + ry, w, ry * 2, base(f)));
        ds.push(gen.line(x, y + ry, x, y + h - ry, base()));
        ds.push(gen.line(x + w, y + ry, x + w, y + h - ry, base()));
        ds.push(gen.path(`M${x} ${y + h - ry} A ${w / 2} ${ry} 0 0 0 ${x + w} ${y + h - ry}`, base()));
        break;
      }
      case "person": {
        const r = Math.min(w, h) * 0.2;
        const hx = cx;
        const hy = y + r + 2;
        ds.push(gen.circle(hx, hy, r * 2, base(f)));
        ds.push(gen.line(hx, hy + r, hx, y + h * 0.68, base()));
        ds.push(gen.linearPath([[x + 6, y + h * 0.42], [hx, y + h * 0.36], [x + w - 6, y + h * 0.42]], base()));
        ds.push(gen.linearPath([[x + 10, y + h], [hx, y + h * 0.68], [x + w - 10, y + h]], base()));
        break;
      }
    }
    push(ds, o, "ink", fillTone);

    if (n.label) {
      const hasSub = Boolean(n.sub);
      let ly = cy + (hasSub ? -3 : 6);
      let anchor: SketchLabel["anchor"] = "middle";
      let lx = cx;
      if (n.labelAt === "top") {
        ly = y + 26;
        lx = x + 18;
        anchor = "start";
      } else if (n.labelAt === "below") {
        ly = y + h + 24;
      } else if (n.shape === "cyl") {
        ly = cy + 10;
      }
      labels.push({ x: lx, y: ly, text: n.label, size: 20, tone: "ink", anchor, order: o, weight: 600 });
      if (n.sub) {
        labels.push({ x: lx, y: ly + 18, text: n.sub, size: 15, tone: "muted", anchor, order: o });
      }
    }
  });

  spec.edges.forEach((e) => {
    const a = spec.nodes.find((n) => n.id === e.from);
    const b = spec.nodes.find((n) => n.id === e.to);
    if (!a || !b) throw new Error(`sketch "${spec.title}": unknown edge ${e.from} -> ${e.to}`);
    const o = Math.max(order.get(a.id)!, order.get(b.id)!) + 0.9;
    const ca = center(a);
    const cb = center(b);
    const bend = e.bend ?? 0;
    const mid: Pt = [(ca[0] + cb[0]) / 2, (ca[1] + cb[1]) / 2];
    const len = Math.hypot(cb[0] - ca[0], cb[1] - ca[1]) || 1;
    const nx = -(cb[1] - ca[1]) / len;
    const ny = (cb[0] - ca[0]) / len;
    const cp: Pt = [mid[0] + nx * bend, mid[1] + ny * bend];
    const p0 = boundary(a, bend ? cp : cb);
    const p1 = boundary(b, bend ? cp : ca);
    const opts = base({ roughness: 0.9, strokeWidth: 1.5, disableMultiStroke: e.dashed ?? false });

    const ds: ReturnType<typeof gen.rectangle>[] = [];
    ds.push(
      bend
        ? gen.path(`M${p0[0]} ${p0[1]} Q${cp[0]} ${cp[1]} ${p1[0]} ${p1[1]}`, opts)
        : gen.line(p0[0], p0[1], p1[0], p1[1], opts),
    );
    push(ds, o, "ink", "pen", e.dashed);

    const heads: ReturnType<typeof gen.rectangle>[] = [];
    const arrow = (tip: Pt, from: Pt) => {
      const ang = Math.atan2(tip[1] - from[1], tip[0] - from[0]);
      const L = 11;
      const s = 0.45;
      heads.push(
        gen.linearPath(
          [
            [tip[0] - L * Math.cos(ang - s), tip[1] - L * Math.sin(ang - s)],
            tip,
            [tip[0] - L * Math.cos(ang + s), tip[1] - L * Math.sin(ang + s)],
          ],
          base({ roughness: 0.6, strokeWidth: 1.6, disableMultiStroke: true }),
        ),
      );
    };
    if (e.head !== false) arrow(p1, bend ? cp : p0);
    if (e.both) arrow(p0, bend ? cp : p1);
    push(heads, o + 0.4, "ink");

    if (e.label) {
      labels.push({
        x: e.lx ?? cp[0],
        y: e.ly ?? cp[1] - 8,
        text: e.label,
        size: 16,
        tone: "pen",
        anchor: "middle",
        order: o + 0.5,
      });
    }
  });

  const maxOrder = Math.max(0, ...paths.map((p) => p.order), ...labels.map((l) => l.order));
  for (const t of spec.texts ?? []) {
    labels.push({
      x: t.x,
      y: t.y,
      text: t.text,
      size: t.size ?? 17,
      tone: t.tone ?? "pen",
      anchor: t.anchor ?? "middle",
      order: maxOrder + 0.5,
      rotate: t.rotate,
    });
  }

  return { paths, labels, viewBox: `0 0 ${spec.size[0]} ${spec.size[1]}` };
}
