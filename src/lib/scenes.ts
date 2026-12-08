import rough from "roughjs";
import type { Options } from "roughjs/bin/core";
import type { Tone } from "./sketch";

/**
 * Small hand-drawn scenes (viewBox 320 x 220), one per experience bullet.
 * Generated with roughjs at build time; the client only animates the paths.
 */

type Fill = "pen" | "marker";
type Op =
  | { k: "rect"; x: number; y: number; w: number; h: number; r?: number; tone?: Tone; fill?: Fill }
  | { k: "ellipse"; cx: number; cy: number; w: number; h: number; tone?: Tone; fill?: Fill }
  | { k: "line"; x1: number; y1: number; x2: number; y2: number; tone?: Tone; sw?: number }
  | { k: "path"; d: string; tone?: Tone; fill?: Fill; sw?: number }
  | { k: "poly"; pts: [number, number][]; tone?: Tone; fill?: Fill }
  | { k: "swipe"; d: string; sw?: number }
  | { k: "text"; x: number; y: number; text: string; size?: number; tone?: Tone; rotate?: number; anchor?: "start" | "middle" | "end" };

export type ScenePath = { d: string; tone: Tone; width: number; fill: boolean; swipe?: boolean; order: number };
export type SceneText = { x: number; y: number; text: string; size: number; tone: Tone; rotate?: number; anchor: "start" | "middle" | "end"; order: number };
export type Scene = { caption: string; paths: ScenePath[]; texts: SceneText[] };

const gen = rough.generator();

function rr(x: number, y: number, w: number, h: number, r: number) {
  const q = Math.min(r, h / 2, w / 2);
  return `M${x + q} ${y} L${x + w - q} ${y} Q${x + w} ${y} ${x + w} ${y + q} L${x + w} ${y + h - q} Q${x + w} ${y + h} ${x + w - q} ${y + h} L${x + q} ${y + h} Q${x} ${y + h} ${x} ${y + h - q} L${x} ${y + q} Q${x} ${y} ${x + q} ${y} Z`;
}

function build(caption: string, seed: number, ops: Op[]): Scene {
  const paths: ScenePath[] = [];
  const texts: SceneText[] = [];
  let s = seed * 7919;
  const next = () => (s = (s * 48271) % 2147483647);

  ops.forEach((op, order) => {
    if (op.k === "text") {
      texts.push({ x: op.x, y: op.y, text: op.text, size: op.size ?? 17, tone: op.tone ?? "ink", rotate: op.rotate, anchor: op.anchor ?? "middle", order });
      return;
    }
    if (op.k === "swipe") {
      paths.push({ d: op.d, tone: "marker", width: op.sw ?? 13, fill: false, swipe: true, order });
      return;
    }
    const fill: Options = "fill" in op && op.fill
      ? { fill: "F", fillStyle: "hachure", hachureAngle: -38, hachureGap: op.fill === "marker" ? 4.5 : 6.5, fillWeight: op.fill === "marker" ? 2.4 : 1.1 }
      : {};
    const o: Options = { stroke: "S", strokeWidth: "sw" in op && op.sw ? op.sw : 1.6, roughness: 1.1, bowing: 1, seed: next(), ...fill };
    const d =
      op.k === "rect"
        ? op.r
          ? gen.path(rr(op.x, op.y, op.w, op.h, op.r), o)
          : gen.rectangle(op.x, op.y, op.w, op.h, o)
        : op.k === "ellipse"
          ? gen.ellipse(op.cx, op.cy, op.w, op.h, o)
          : op.k === "line"
            ? gen.line(op.x1, op.y1, op.x2, op.y2, o)
            : op.k === "poly"
              ? gen.polygon(op.pts, o)
              : gen.path(op.d, o);
    const tone = op.tone ?? "ink";
    const fillTone: Tone = "fill" in op && op.fill === "marker" ? "marker" : "pen";
    for (const p of gen.toPaths(d)) {
      if (p.stroke === "none") continue;
      const isFill = p.stroke === "F";
      paths.push({ d: p.d, tone: isFill ? fillTone : tone, width: p.strokeWidth, fill: isFill, order: isFill ? order + 0.4 : order });
    }
  });

  return { caption, paths, texts };
}

const arrowHead = (x: number, y: number, dx: number, dy: number, tone: Tone = "ink"): Op => {
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const a: [number, number] = [x - ux * 11 - uy * 6, y - uy * 11 + ux * 6];
  const b: [number, number] = [x - ux * 11 + uy * 6, y - uy * 11 - ux * 6];
  return { k: "path", d: `M${a[0]} ${a[1]} L${x} ${y} L${b[0]} ${b[1]}`, tone };
};

export function experienceScenes(): Scene[] {
  return [
    // 1. architecture + production features
    build("blueprint in, feature out", 1, [
      { k: "swipe", d: "M44 66 L198 66" },
      { k: "rect", x: 24, y: 24, w: 196, h: 160, r: 12 },
      { k: "line", x1: 24, y1: 46, x2: 220, y2: 46 },
      { k: "ellipse", cx: 38, cy: 35, w: 7, h: 7 },
      { k: "ellipse", cx: 50, cy: 35, w: 7, h: 7 },
      { k: "ellipse", cx: 62, cy: 35, w: 7, h: 7 },
      { k: "rect", x: 38, y: 58, w: 168, h: 16 },
      { k: "rect", x: 38, y: 84, w: 42, h: 86, fill: "pen" },
      { k: "rect", x: 88, y: 84, w: 54, h: 38 },
      { k: "rect", x: 150, y: 84, w: 56, h: 38, fill: "marker" },
      { k: "rect", x: 88, y: 130, w: 118, h: 40 },
      { k: "text", x: 270, y: 66, text: "</>", size: 34, tone: "pen" },
      { k: "path", d: "M270 84 C 272 120, 262 142, 232 146", tone: "pen" },
      arrowHead(230, 146, -1, 0.1, "pen"),
      { k: "text", x: 276, y: 192, text: "React, Next, Node", size: 15, tone: "muted", rotate: -4 },
    ]),

    // 2. technical calls + production deploys
    build("make the call, ship to prod", 2, [
      { k: "poly", pts: [[60, 70], [92, 102], [60, 134], [28, 102]] },
      { k: "text", x: 60, y: 108, text: "go?", size: 18 },
      { k: "path", d: "M96 102 C 112 100, 120 98, 132 98", tone: "pen" },
      arrowHead(134, 98, 1, 0, "pen"),
      { k: "path", d: "M190 22 C 216 48, 220 98, 210 128 L170 128 C 160 98, 164 48, 190 22 Z", fill: "marker" },
      { k: "ellipse", cx: 190, cy: 72, w: 24, h: 24, fill: "pen" },
      { k: "poly", pts: [[170, 104], [150, 134], [170, 128]] },
      { k: "poly", pts: [[210, 104], [230, 134], [210, 128]] },
      { k: "path", d: "M176 134 C 178 154, 184 162, 190 178 C 196 162, 202 154, 204 134", tone: "pen" },
      { k: "ellipse", cx: 160, cy: 196, w: 34, h: 18, tone: "muted" },
      { k: "ellipse", cx: 192, cy: 202, w: 40, h: 20, tone: "muted" },
      { k: "ellipse", cx: 226, cy: 196, w: 32, h: 16, tone: "muted" },
      { k: "text", x: 276, y: 60, text: "v2.4", size: 18, tone: "pen", rotate: 8 },
      { k: "text", x: 280, y: 82, text: "to prod", size: 15, tone: "muted", rotate: 8 },
    ]),

    // 3. payments + web3 wallets
    build("cards, coins and wallets", 3, [
      { k: "rect", x: 22, y: 56, w: 156, h: 98, r: 12 },
      { k: "rect", x: 22, y: 76, w: 156, h: 16, fill: "marker" },
      { k: "rect", x: 38, y: 104, w: 26, h: 18, r: 4 },
      { k: "line", x1: 38, y1: 138, x2: 150, y2: 138, tone: "muted" },
      { k: "text", x: 140, y: 122, text: "stripe", size: 16, tone: "pen" },
      { k: "path", d: "M184 110 C 196 102, 204 100, 214 104", tone: "pen" },
      arrowHead(216, 105, 1, 0.3, "pen"),
      { k: "rect", x: 222, y: 96, w: 86, h: 70, r: 10 },
      { k: "path", d: "M222 112 L308 112" },
      { k: "rect", x: 280, y: 126, w: 28, h: 22, r: 6, fill: "pen" },
      { k: "ellipse", cx: 250, cy: 60, w: 44, h: 44, fill: "marker" },
      { k: "text", x: 250, y: 67, text: "$", size: 22 },
      { k: "ellipse", cx: 290, cy: 46, w: 30, h: 30 },
      { k: "text", x: 290, y: 52, text: "eth", size: 14, tone: "pen" },
      { k: "text", x: 262, y: 196, text: "0x...a9f", size: 15, tone: "muted", rotate: -3 },
    ]),

    // 4. real-time: chat, location, tickets
    build("live, as it happens", 4, [
      { k: "path", d: "M26 26 L150 26 Q158 26 158 34 L158 70 Q158 78 150 78 L56 78 L40 92 L42 78 L34 78 Q26 78 26 70 L26 34 Q26 26 34 26 Z" },
      { k: "line", x1: 40, y1: 44, x2: 138, y2: 44, tone: "muted" },
      { k: "line", x1: 40, y1: 60, x2: 110, y2: 60, tone: "muted" },
      { k: "path", d: "M98 100 L210 100 Q218 100 218 108 L218 132 Q218 140 210 140 L200 140 L204 154 L186 140 L106 140 Q98 140 98 132 L98 108 Q98 100 106 100 Z", fill: "pen" },
      { k: "ellipse", cx: 128, cy: 120, w: 8, h: 8 },
      { k: "ellipse", cx: 146, cy: 120, w: 8, h: 8 },
      { k: "ellipse", cx: 164, cy: 120, w: 8, h: 8 },
      { k: "path", d: "M268 128 C 248 100, 242 86, 242 72 C 242 56, 254 46, 268 46 C 282 46, 294 56, 294 72 C 294 86, 288 100, 268 128 Z" },
      { k: "ellipse", cx: 268, cy: 72, w: 18, h: 18, fill: "marker" },
      { k: "path", d: "M232 40 C 224 54, 224 76, 232 90", tone: "pen" },
      { k: "path", d: "M304 40 C 312 54, 312 76, 304 90", tone: "pen" },
      { k: "rect", x: 30, y: 164, w: 124, h: 40, r: 6 },
      { k: "text", x: 82, y: 190, text: "#142 open", size: 16 },
      { k: "ellipse", cx: 140, cy: 184, w: 10, h: 10, fill: "marker" },
      { k: "text", x: 252, y: 180, text: "socket.io", size: 16, tone: "pen", rotate: -5 },
    ]),

    // 5. AWS + nginx + docker
    build("cloud, containers, nginx", 5, [
      { k: "path", d: "M92 82 C 66 82, 60 54, 86 50 C 88 26, 122 20, 136 38 C 150 14, 196 20, 196 50 C 224 48, 230 82, 202 82 Z", fill: "pen" },
      { k: "text", x: 144, y: 70, text: "AWS", size: 20 },
      { k: "path", d: "M110 88 L100 112", tone: "muted" },
      { k: "path", d: "M186 88 L214 120", tone: "muted" },
      { k: "rect", x: 52, y: 116, w: 96, h: 88, r: 6 },
      { k: "line", x1: 52, y1: 145, x2: 148, y2: 145 },
      { k: "line", x1: 52, y1: 174, x2: 148, y2: 174 },
      { k: "ellipse", cx: 132, cy: 130, w: 7, h: 7, fill: "marker" },
      { k: "ellipse", cx: 132, cy: 159, w: 7, h: 7, fill: "marker" },
      { k: "ellipse", cx: 132, cy: 189, w: 7, h: 7, fill: "marker" },
      { k: "rect", x: 190, y: 156, w: 52, h: 30 },
      { k: "rect", x: 246, y: 156, w: 52, h: 30, fill: "marker" },
      { k: "rect", x: 218, y: 124, w: 52, h: 30, fill: "pen" },
      { k: "text", x: 100, y: 214, text: "nginx", size: 15, tone: "muted" },
      { k: "text", x: 290, y: 112, text: "docker", size: 15, tone: "pen", rotate: -6 },
    ]),

    // 6. AI in products
    build("AI that does real work", 6, [
      { k: "line", x1: 160, y1: 58, x2: 160, y2: 36 },
      { k: "ellipse", cx: 160, cy: 30, w: 14, h: 14, fill: "marker" },
      { k: "rect", x: 102, y: 58, w: 116, h: 96, r: 18 },
      { k: "rect", x: 88, y: 90, w: 14, h: 30, r: 4 },
      { k: "rect", x: 218, y: 90, w: 14, h: 30, r: 4 },
      { k: "ellipse", cx: 136, cy: 98, w: 20, h: 20, fill: "pen" },
      { k: "ellipse", cx: 184, cy: 98, w: 20, h: 20, fill: "pen" },
      { k: "path", d: "M134 128 C 146 140, 174 140, 186 128" },
      { k: "path", d: "M50 40 C 51 50, 55 54, 66 56 C 55 58, 51 62, 50 72 C 49 62, 45 58, 34 56 C 45 54, 49 50, 50 40", tone: "pen" },
      { k: "path", d: "M272 150 C 273 158, 276 161, 284 162 C 276 163, 273 166, 272 174 C 271 166, 268 163, 260 162 C 268 161, 271 158, 272 150", tone: "pen" },
      { k: "path", d: "M236 34 L304 34 Q310 34 310 40 L310 62 Q310 68 304 68 L252 68 L242 78 L244 68 L242 68 Q236 68 236 62 L236 40 Q236 34 242 34 Z" },
      { k: "text", x: 273, y: 57, text: "RAG", size: 17, tone: "pen" },
      { k: "swipe", d: "M110 186 L210 186", sw: 12 },
      { k: "text", x: 160, y: 192, text: "LLM APIs", size: 17 },
    ]),

    // 7. R&D: explore + prototype
    build("prototype the what-ifs", 7, [
      { k: "path", d: "M150 30 C 112 30, 96 72, 122 100 C 132 112, 134 120, 134 132 L166 132 C 166 120, 168 112, 178 100 C 204 72, 188 30, 150 30 Z", fill: "marker" },
      { k: "path", d: "M138 104 L144 86 L150 100 L156 86 L162 104", tone: "pen" },
      { k: "rect", x: 136, y: 138, w: 28, h: 10, r: 3 },
      { k: "rect", x: 140, y: 152, w: 20, h: 10, r: 3 },
      { k: "line", x1: 150, y1: 10, x2: 150, y2: 20, tone: "pen" },
      { k: "line", x1: 92, y1: 30, x2: 100, y2: 38, tone: "pen" },
      { k: "line", x1: 208, y1: 30, x2: 200, y2: 38, tone: "pen" },
      { k: "line", x1: 74, y1: 78, x2: 86, y2: 78, tone: "pen" },
      { k: "line", x1: 214, y1: 78, x2: 226, y2: 78, tone: "pen" },
      { k: "text", x: 264, y: 120, text: "what if...?", size: 19, tone: "pen", rotate: -7 },
      { k: "path", d: "M52 140 L52 168 L36 196 L84 196 L68 168 L68 140" },
      { k: "line", x1: 46, y1: 140, x2: 74, y2: 140 },
      { k: "path", d: "M42 186 L78 186", tone: "pen", sw: 3 },
    ]),

    // 8. LMS + React Native food app
    build("a classroom and a burger", 8, [
      { k: "rect", x: 34, y: 18, w: 96, h: 186, r: 16 },
      { k: "line", x1: 70, y1: 30, x2: 94, y2: 30, tone: "muted" },
      { k: "path", d: "M54 92 C 56 66, 108 66, 110 92 Z", fill: "marker" },
      { k: "rect", x: 52, y: 98, w: 60, h: 12, r: 5, fill: "pen" },
      { k: "path", d: "M54 116 L110 116 C 110 128, 54 128, 54 116 Z" },
      { k: "rect", x: 50, y: 152, w: 64, h: 26, r: 13, fill: "marker" },
      { k: "text", x: 82, y: 170, text: "order", size: 15 },
      { k: "poly", pts: [[180, 82], [240, 58], [300, 82], [240, 106]] },
      { k: "path", d: "M204 94 L204 122 C 224 136, 256 136, 276 122 L276 94" },
      { k: "path", d: "M300 82 L300 112", tone: "pen" },
      { k: "ellipse", cx: 300, cy: 116, w: 8, h: 8, fill: "pen" },
      { k: "rect", x: 194, y: 150, w: 92, h: 52, r: 4 },
      { k: "line", x1: 240, y1: 150, x2: 240, y2: 202 },
      { k: "text", x: 217, y: 182, text: "LMS", size: 15, tone: "pen" },
    ]),

    // 9. security checklist + docker
    build("checked, packed, repeatable", 9, [
      { k: "path", d: "M60 34 L120 20 L180 34 C 182 102, 160 152, 120 182 C 80 152, 58 102, 60 34 Z", fill: "pen" },
      { k: "path", d: "M92 96 L114 120 L152 70", sw: 3.4 },
      { k: "rect", x: 212, y: 40, w: 86, h: 116, r: 8 },
      { k: "rect", x: 236, y: 32, w: 38, h: 16, r: 4, fill: "marker" },
      { k: "rect", x: 226, y: 64, w: 14, h: 14 },
      { k: "path", d: "M228 70 L233 76 L242 62", tone: "pen", sw: 2 },
      { k: "line", x1: 250, y1: 71, x2: 286, y2: 71, tone: "muted" },
      { k: "rect", x: 226, y: 92, w: 14, h: 14 },
      { k: "path", d: "M228 98 L233 104 L242 90", tone: "pen", sw: 2 },
      { k: "line", x1: 250, y1: 99, x2: 280, y2: 99, tone: "muted" },
      { k: "rect", x: 226, y: 120, w: 14, h: 14 },
      { k: "line", x1: 250, y1: 127, x2: 284, y2: 127, tone: "muted" },
      { k: "rect", x: 206, y: 176, w: 52, h: 28, fill: "marker" },
      { k: "text", x: 290, y: 196, text: "python", size: 15, tone: "pen", rotate: -5 },
    ]),
  ];
}
