import { paintBlueprint } from "./clothArt";

/**
 * Tearable cloth: a Verlet particle grid with distance constraints, drawn as
 * texture-mapped, fold-shaded triangles on a 2D canvas. Framework-free; see
 * components/contact/Cloth.tsx for how it is mounted.
 */

type Point = {
  x: number;
  y: number;
  /** previous position: Verlet stores velocity implicitly as (x - px) */
  px: number;
  py: number;
  pinned: boolean;
  /** held by the cursor this step (acts like a moving pin) */
  held: boolean;
  /** rest position within the sheet (0..width, 0..height): its texture coordinate */
  ux: number;
  uy: number;
  /** grab offset from the cursor, set on pointerdown */
  ox: number;
  oy: number;
};

type Stick = { a: Point; b: Point; alive: boolean };

const STEP = 1 / 60; // fixed time step: identical behaviour at any frame rate
const MAX_STEPS = 4; // after a stall, don't try to catch up more than this
const PASSES = 5; // constraint relaxation passes per step
const TEAR = 3; // a stick tears when stretched past TEAR × rest length
const GRAVITY = 1100; // px/s²
const DAMPING = 0.99; // a touch of air drag so the sheet settles
const GRAB_RADIUS = 26;
const CUT_RADIUS = 7;
const SHADE_LEVELS = 32;
const TEX_SCALE = 2; // texture pixels per CSS pixel, so the print stays crisp on retina

// Fold shading is an overlay on the texture: dark where the cell is squashed, a
// faint highlight where it's stretched. Precomputed so a frame builds no strings.
const SHADOWS = Array.from({ length: SHADE_LEVELS + 1 }, (_, k) => `rgb(6 10 48 / ${((k / SHADE_LEVELS) * 0.85).toFixed(3)})`);
const LIGHTS = Array.from({ length: SHADE_LEVELS + 1 }, (_, k) => `rgb(255 255 255 / ${((k / SHADE_LEVELS) * 0.3).toFixed(3)})`);

export type ClothOptions = {
  canvas: HTMLCanvasElement;
  /** element that receives pointer events (the canvas itself is pointer-events: none) */
  surface: HTMLElement;
  /** box (in the surface) the cloth hangs in: its top edge is the line, its width sets the column count */
  anchor: HTMLElement;
  spacing?: number;
  maxCols?: number;
  maxRows?: number;
  wind?: boolean;
  onTear?: () => void;
};

export function mountCloth(opts: ClothOptions) {
  const { canvas, surface, anchor, spacing = 12, maxCols = 40, maxRows = 25, onTear } = opts;
  const ctx = canvas.getContext("2d")!;
  const wind = opts.wind ?? true;

  let W = 0;
  let H = 0;
  let dpr = 1;
  let cols = 0;
  let rows = 0;
  let points: Point[] = [];
  let sticks: Stick[] = [];
  /** h[j*cols+i]: stick (i,j)→(i+1,j); v[j*cols+i]: stick (i,j)→(i,j+1). Used to skip torn triangles. */
  let h: (Stick | null)[] = [];
  let v: (Stick | null)[] = [];
  let pins: Point[] = [];
  let geomKey = "";
  let tornReported = false;

  // ---------- palette + artwork ----------
  let rope = "#66686f";
  let peg = "#c98a59";
  let pegInk = "#5a3418";
  /** the printed artwork, painted once per build at TEX_SCALE × the cloth's rest size */
  let tex: HTMLCanvasElement | null = null;

  function readPalette() {
    const css = getComputedStyle(document.documentElement);
    const get = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
    rope = get("--ink-3", rope);
    peg = get("--kraft", peg);
    pegInk = get("--kraft-ink", pegInk);
  }

  function paintTexture() {
    tex = paintBlueprint((cols - 1) * spacing, (rows - 1) * spacing, TEX_SCALE);
  }

  // ---------- build ----------
  function build() {
    const s = surface.getBoundingClientRect();
    const a = anchor.getBoundingClientRect();
    const x0 = a.left - s.left;
    const y0 = a.top - s.top;
    cols = Math.max(2, Math.min(maxCols, Math.floor(a.width / spacing) + 1));
    rows = Math.max(2, Math.min(maxRows, Math.floor(a.height / spacing) + 1));
    // centre the grid inside the anchor box horizontally
    const left = x0 + (a.width - (cols - 1) * spacing) / 2;

    points = [];
    sticks = [];
    pins = [];
    h = new Array(cols * rows).fill(null);
    v = new Array(cols * rows).fill(null);

    // pegs roughly every 4 points along the top row, spread evenly so both corners are pegged
    const gaps = Math.max(1, Math.round((cols - 1) / 4));
    const pegAt = new Set(Array.from({ length: gaps + 1 }, (_, k) => Math.round((k * (cols - 1)) / gaps)));

    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const x = left + i * spacing;
        const y = y0 + j * spacing;
        const pinned = j === 0 && pegAt.has(i);
        const p: Point = { x, y, px: x, py: y, pinned, held: false, ux: i * spacing, uy: j * spacing, ox: 0, oy: 0 };
        points.push(p);
        if (pinned) pins.push(p);
        // join to the left and upper neighbour: every point ends up linked right and down
        if (i > 0) {
          const st = { a: points[j * cols + i - 1], b: p, alive: true };
          sticks.push(st);
          h[j * cols + i - 1] = st;
        }
        if (j > 0) {
          const st = { a: points[(j - 1) * cols + i], b: p, alive: true };
          sticks.push(st);
          v[(j - 1) * cols + i] = st;
        }
      }
    }
    tornReported = false;
    readPalette();
    paintTexture();
  }

  // ---------- simulate ----------
  let time = 0;
  const mouse = { x: 0, y: 0, px: 0, py: 0, mode: "none" as "none" | "drag" | "cut" };

  function windAt(i: number, j: number, t: number): [number, number] {
    // A slow gust envelope (sum of incommensurate sines never quite repeats)...
    const gust = 0.55 + 0.25 * Math.sin(t * 0.63) + 0.2 * Math.sin(t * 1.71 + 1.3) + 0.15 * Math.sin(t * 0.27 + 4);
    // ...times a ripple travelling across the sheet, so it doesn't move as one slab.
    const ripple = Math.sin(i * 0.33 + t * 2.3) * Math.cos(j * 0.21 - t * 1.4);
    const fx = gust * 110 + ripple * 75;
    const fy = ripple * 60 - gust * 30;
    return [fx, fy];
  }

  function step() {
    time += STEP;
    const dt2 = STEP * STEP;

    // 1. Verlet integration: velocity = position - previous position.
    for (let k = 0; k < points.length; k++) {
      const p = points[k];
      if (p.pinned) continue;
      if (p.held) {
        // a held point follows the cursor; keeping the old position as px
        // means it flies off with the cursor's velocity when released
        p.px = p.x;
        p.py = p.y;
        p.x = mouse.x + p.ox;
        p.y = mouse.y + p.oy;
        continue;
      }
      let ax = 0;
      let ay = GRAVITY;
      if (wind) {
        const [fx, fy] = windAt(k % cols, (k / cols) | 0, time);
        ax += fx;
        ay += fy;
      }
      const vx = (p.x - p.px) * DAMPING;
      const vy = (p.y - p.py) * DAMPING;
      p.px = p.x;
      p.py = p.y;
      p.x += vx + ax * dt2;
      p.y += vy + ay * dt2;
    }

    // 2. Cutting: kill sticks whose midpoint lies near the cursor's path this step.
    if (mouse.mode === "cut") {
      for (const st of sticks) {
        if (!st.alive) continue;
        const mx = (st.a.x + st.b.x) / 2;
        const my = (st.a.y + st.b.y) / 2;
        if (distToSegment(mx, my, mouse.px, mouse.py, mouse.x, mouse.y) < CUT_RADIUS) st.alive = false;
      }
      mouse.px = mouse.x;
      mouse.py = mouse.y;
    }

    // 3. Relaxation: pull each stick's ends back toward the rest length.
    let tore = false;
    for (let pass = 0; pass < PASSES; pass++) {
      for (const st of sticks) {
        if (!st.alive) continue;
        const { a, b } = st;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.sqrt(dx * dx + dy * dy) || 0.0001;
        // Tearing is just this: over-stretched sticks disappear.
        if (d > spacing * TEAR) {
          st.alive = false;
          tore = true;
          continue;
        }
        const diff = (d - spacing) / d;
        const aFixed = a.pinned || a.held;
        const bFixed = b.pinned || b.held;
        // each free end moves halfway; if the other end is fixed it takes the whole correction
        const fa = aFixed ? 0 : bFixed ? 1 : 0.5;
        const fb = bFixed ? 0 : aFixed ? 1 : 0.5;
        a.x += dx * diff * fa;
        a.y += dy * diff * fa;
        b.x -= dx * diff * fb;
        b.y -= dy * diff * fb;
      }
    }

    if (tore || mouse.mode === "cut") {
      // drop dead sticks so later passes skip them (h/v still reference them for drawing)
      sticks = sticks.filter((st) => st.alive);
      if (!tornReported && sticks.length < (cols - 1) * rows + cols * (rows - 1)) {
        tornReported = true;
        onTear?.();
      }
    }
  }

  // ---------- draw ----------
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (!pins.length) return;

    // clothesline: sags a little between pegs, with a nail at each end
    const first = pins[0];
    const last = pins[pins.length - 1];
    const lineL = first.x - 22;
    const lineR = last.x + 22;
    ctx.strokeStyle = rope;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(lineL, first.y - 2);
    let prevX = lineL;
    for (const p of [...pins, { x: lineR, y: first.y - 2 }]) {
      ctx.quadraticCurveTo((prevX + p.x) / 2, p.y + 3, p.x, p.y);
      prevX = p.x;
    }
    ctx.stroke();
    ctx.fillStyle = rope;
    for (const x of [lineL, lineR]) {
      ctx.beginPath();
      ctx.arc(x, first.y - 2, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fabric: each cell is two triangles (a,b,d) and (a,d,c). A triangle is
    // skipped if either of its two grid edges has torn (the diagonal isn't a stick).
    const rest = (spacing * spacing) / 2;
    for (let j = 0; j < rows - 1; j++) {
      for (let i = 0; i < cols - 1; i++) {
        const k = j * cols + i;
        const a = points[k];
        const b = points[k + 1];
        const c = points[k + cols];
        const d = points[k + cols + 1];
        const cell = j * (cols - 1) + i;
        const top = h[k]?.alive;
        const right = v[k + 1]?.alive;
        const bottom = h[k + cols]?.alive;
        const left = v[k]?.alive;
        if (top && right) tri(a, b, d, cell, rest);
        if (bottom && left) tri(a, d, c, cell, rest);
      }
    }

    // wooden pegs over the line
    for (const p of pins) {
      ctx.fillStyle = peg;
      ctx.strokeStyle = pegInk;
      ctx.lineWidth = 1;
      roundRect(p.x - 3, p.y - 8, 6, 15, 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - 5);
      ctx.lineTo(p.x, p.y + 5);
      ctx.stroke();
    }
  }

  function tri(p: Point, q: Point, r: Point, cell: number, rest: number) {
    // Projected area vs rest area: where the sheet folds toward or away from the
    // viewer its 2D footprint shrinks, so squashed cells are drawn darker.
    // A negative area means the triangle flipped over: show it as the shadowed back side.
    const area = ((q.x - p.x) * (r.y - p.y) - (r.x - p.x) * (q.y - p.y)) / 2;
    const ratio = area / rest;
    const overlay =
      ratio < 0
        ? SHADOWS[Math.round((0.55 + 0.2 * Math.min(-ratio, 1)) * SHADE_LEVELS)]
        : ratio < 1
          ? SHADOWS[Math.round((1 - ratio) * 0.8 * SHADE_LEVELS)]
          : LIGHTS[Math.round(Math.min(ratio - 1, 0.25) * 4 * SHADE_LEVELS)];

    // Clip to the triangle, nudged ~0.6px outward from its centre so neighbours
    // overlap and no hairline seams show between them.
    const mx = (p.x + q.x + r.x) / 3;
    const my = (p.y + q.y + r.y) / 3;
    ctx.save();
    ctx.beginPath();
    for (const [k, pt] of [p, q, r].entries()) {
      const dx = pt.x - mx;
      const dy = pt.y - my;
      const f = 0.6 / (Math.sqrt(dx * dx + dy * dy) || 1);
      if (k) ctx.lineTo(pt.x + dx * f, pt.y + dy * f);
      else ctx.moveTo(pt.x + dx * f, pt.y + dy * f);
    }
    ctx.clip();

    if (tex) {
      // Affine texture mapping: the triangle's rest-grid coordinates (u, v) map
      // to where its corners are now; solve that 2×3 transform and draw just
      // this cell's patch of the artwork through it.
      const i = cell % (cols - 1);
      const j = (cell / (cols - 1)) | 0;
      const u0 = p.ux, v0 = p.uy;
      const du1 = q.ux - u0, dv1 = q.uy - v0;
      const du2 = r.ux - u0, dv2 = r.uy - v0;
      const det = du1 * dv2 - du2 * dv1;
      const x1 = q.x - p.x, y1 = q.y - p.y;
      const x2 = r.x - p.x, y2 = r.y - p.y;
      const a = (x1 * dv2 - x2 * dv1) / det;
      const b = (y1 * dv2 - y2 * dv1) / det;
      const c = (x2 * du1 - x1 * du2) / det;
      const d = (y2 * du1 - y1 * du2) / det;
      const e = p.x - a * u0 - c * v0;
      const f = p.y - b * u0 - d * v0;
      ctx.setTransform(dpr * a, dpr * b, dpr * c, dpr * d, dpr * e, dpr * f);
      // source patch = this cell plus a 1-unit margin, in texture pixels
      const sx = Math.max(0, (i - 0.1) * spacing);
      const sy = Math.max(0, (j - 0.1) * spacing);
      const sw = spacing * 1.2;
      const sh = spacing * 1.2;
      ctx.drawImage(tex, sx * TEX_SCALE, sy * TEX_SCALE, sw * TEX_SCALE, sh * TEX_SCALE, sx, sy, sw, sh);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    ctx.fillStyle = overlay;
    ctx.fill();
    ctx.restore();
  }

  function roundRect(x: number, y: number, w: number, hh: number, r: number) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + hh, r);
    ctx.arcTo(x + w, y + hh, x, y + hh, r);
    ctx.arcTo(x, y + hh, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // ---------- loop ----------
  let raf = 0;
  let last = 0;
  let acc = 0;
  let running = false;

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    acc += Math.min((now - last) / 1000, STEP * MAX_STEPS);
    last = now;
    while (acc >= STEP) {
      step();
      acc -= STEP;
    }
    draw();
  }

  function start() {
    if (running) return;
    running = true;
    last = performance.now();
    acc = 0;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  // ---------- sizing: sharp on high-DPI, rebuilt when the layout changes ----------
  function resize() {
    const r = surface.getBoundingClientRect();
    const a = anchor.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width;
    H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    // only rehang when the hanging box itself moved or changed size
    const key = [a.left - r.left, a.top - r.top, a.width, a.height].map(Math.round).join();
    if (key !== geomKey) {
      geomKey = key;
      build();
    }
    draw();
  }

  // ---------- input ----------
  function local(e: PointerEvent) {
    const r = surface.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function nearCloth(x: number, y: number, radius: number) {
    const r2 = radius * radius;
    for (const p of points) {
      const dx = p.x - x;
      const dy = p.y - y;
      if (dx * dx + dy * dy < r2) return true;
    }
    return false;
  }

  function onDown(e: PointerEvent) {
    if ((e.target as Element).closest("a,button,input,textarea,select,[role=button]")) return;
    const { x, y } = local(e);
    if (!nearCloth(x, y, GRAB_RADIUS)) return;
    e.preventDefault(); // no text selection while tugging
    surface.setPointerCapture(e.pointerId);
    mouse.x = mouse.px = x;
    mouse.y = mouse.py = y;
    if (e.button === 2 || e.shiftKey) {
      // right-drag (or shift-drag, for trackpads) cuts
      mouse.mode = "cut";
      surface.style.cursor = "crosshair";
      return;
    }
    if (e.button !== 0) return;
    mouse.mode = "drag";
    surface.style.cursor = "grabbing";
    const r2 = GRAB_RADIUS * GRAB_RADIUS;
    for (const p of points) {
      const dx = p.x - x;
      const dy = p.y - y;
      if (p.pinned || dx * dx + dy * dy > r2) continue;
      p.held = true;
      // gather the grabbed fabric toward the fingertip a little, which pinches a fold
      p.ox = dx * 0.6;
      p.oy = dy * 0.6;
    }
  }

  function onMove(e: PointerEvent) {
    const { x, y } = local(e);
    mouse.x = x;
    mouse.y = y;
    if (mouse.mode === "none") surface.style.cursor = nearCloth(x, y, GRAB_RADIUS) ? "grab" : "";
  }

  function onUp() {
    if (mouse.mode === "none") return;
    mouse.mode = "none";
    for (const p of points) p.held = false;
    surface.style.cursor = "";
  }

  function onContextMenu(e: MouseEvent) {
    const r = surface.getBoundingClientRect();
    if (mouse.mode === "cut" || nearCloth(e.clientX - r.left, e.clientY - r.top, GRAB_RADIUS)) e.preventDefault();
  }

  surface.addEventListener("pointerdown", onDown);
  surface.addEventListener("pointermove", onMove);
  surface.addEventListener("pointerup", onUp);
  surface.addEventListener("pointercancel", onUp);
  surface.addEventListener("lostpointercapture", onUp);
  surface.addEventListener("contextmenu", onContextMenu);

  const ro = new ResizeObserver(resize);
  ro.observe(surface);
  ro.observe(anchor);

  // only simulate while the section is (nearly) on screen
  const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()), { rootMargin: "200px" });
  io.observe(surface);

  // theme switches flip [data-theme] on <html>; the rope and pegs follow it
  const mo = new MutationObserver(() => {
    readPalette();
    draw();
  });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  resize();

  // Canvas text doesn't wait for web fonts: load the three the artwork uses, then repaint it.
  let alive = true;
  const rootCss = getComputedStyle(document.documentElement);
  Promise.all(
    [["--font-bricolage", 800], ["--font-geist-mono", 600], ["--font-caveat", 600]].map(([name, weight]) => {
      const family = rootCss.getPropertyValue(name as string).trim();
      return family ? document.fonts.load(`${weight} 16px ${family}`).catch(() => []) : [];
    }),
  ).then(() => {
    if (!alive || !points.length) return;
    paintTexture();
    draw();
  });

  return {
    rehang() {
      build();
      draw();
    },
    destroy() {
      alive = false;
      stop();
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      surface.removeEventListener("pointerdown", onDown);
      surface.removeEventListener("pointermove", onMove);
      surface.removeEventListener("pointerup", onUp);
      surface.removeEventListener("pointercancel", onUp);
      surface.removeEventListener("lostpointercapture", onUp);
      surface.removeEventListener("contextmenu", onContextMenu);
      surface.style.cursor = "";
    },
  };
}

function distToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  const t = len2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2)) : 0;
  const x = ax + t * dx - px;
  const y = ay + t * dy - py;
  return Math.sqrt(x * x + y * y);
}
