/**
 * The artwork printed on the contact-section cloth: a blueprint of a website,
 * drawn once into an offscreen canvas and texture-mapped onto the sheet.
 * Pen-blue fabric, cream chalk lines, highlighter notes: the site's palette.
 */

/** design size: everything below is laid out on a 468 × 288 board, then scaled to fit */
const DW = 468;
const DH = 288;

export function paintBlueprint(width: number, height: number, scale: number) {
  const tex = document.createElement("canvas");
  tex.width = Math.max(1, Math.round(width * scale));
  tex.height = Math.max(1, Math.round(height * scale));
  const g = tex.getContext("2d")!;

  const css = getComputedStyle(document.documentElement);
  const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  // all theme-stable tokens: the cloth is its own surface, like the ink-wash tiles
  const blue = v("--wash-blue", "#1d36c4");
  const chalk = v("--on-wash", "#f7f7f4");
  const marker = v("--marker", "#d6f25a");
  const ink = v("--marker-ink", "#15161a");
  const display = `${v("--font-bricolage", "")}, ui-sans-serif, sans-serif`;
  const mono = `${v("--font-geist-mono", "")}, ui-monospace, monospace`;
  const hand = `${v("--font-caveat", "")}, cursive`;

  g.scale((tex.width / DW), (tex.height / DH));
  g.lineCap = "round";
  g.lineJoin = "round";

  // fabric + blueprint grid (minor lines match the 12px cloth spacing)
  g.fillStyle = blue;
  g.fillRect(0, 0, DW, DH);
  for (let x = 0; x <= DW; x += 12) line(g, x, 0, x, DH, x % 48 ? "rgb(255 255 255 / 0.06)" : "rgb(255 255 255 / 0.13)", 1);
  for (let y = 0; y <= DH; y += 12) line(g, 0, y, DW, y, y % 48 ? "rgb(255 255 255 / 0.06)" : "rgb(255 255 255 / 0.13)", 1);

  // stitched hem
  g.setLineDash([5, 4]);
  g.strokeStyle = "rgb(247 247 244 / 0.55)";
  g.lineWidth = 1;
  g.strokeRect(6, 6, DW - 12, DH - 12);
  g.setLineDash([]);

  // dimension line over the browser window: |<-- 1440 -->|
  const wx = 24, wy = 34, ww = DW - 48, wh = 196;
  g.globalAlpha = 0.7;
  line(g, wx, 18, wx, 26, chalk, 1);
  line(g, wx + ww, 18, wx + ww, 26, chalk, 1);
  line(g, wx + 2, 22, wx + ww / 2 - 22, 22, chalk, 1);
  line(g, wx + ww / 2 + 22, 22, wx + ww - 2, 22, chalk, 1);
  arrowHead(g, wx + 2, 22, -1, chalk);
  arrowHead(g, wx + ww - 2, 22, 1, chalk);
  text(g, "1440", wx + ww / 2, 25.5, `500 9px ${mono}`, chalk, "center");
  g.globalAlpha = 1;

  // browser window
  g.fillStyle = "rgb(8 12 60 / 0.22)";
  roundRect(g, wx, wy, ww, wh, 9);
  g.fill();
  g.strokeStyle = chalk;
  g.lineWidth = 1.6;
  g.stroke();
  line(g, wx, wy + 20, wx + ww, wy + 20, chalk, 1.2);
  [0, 1, 2].forEach((k) => {
    g.beginPath();
    g.arc(wx + 12 + k * 10, wy + 10, 3, 0, Math.PI * 2);
    if (k === 0) {
      g.fillStyle = marker;
      g.fill();
    } else {
      g.strokeStyle = chalk;
      g.lineWidth = 1;
      g.stroke();
    }
  });
  g.strokeStyle = "rgb(247 247 244 / 0.6)";
  g.lineWidth = 1;
  roundRect(g, wx + ww / 2 - 60, wy + 4.5, 120, 11, 5.5);
  g.stroke();
  text(g, "localhost:3000", wx + ww / 2, wy + 13, `500 8px ${mono}`, "rgb(247 247 244 / 0.85)", "center");

  // hero copy, left column
  const cx = wx + 18;
  g.fillStyle = marker;
  g.beginPath();
  g.arc(cx + 3, wy + 40, 3, 0, Math.PI * 2);
  g.fill();
  text(g, "AVAILABLE FOR WORK", cx + 11, wy + 43, `600 8px ${mono}`, marker);
  text(g, "Your idea,", cx - 1, wy + 79, `800 33px ${display}`, chalk, "left", -1.2);
  text(g, "shipped.", cx - 1, wy + 112, `800 33px ${display}`, chalk, "left", -1.2);
  g.fillStyle = "rgb(247 247 244 / 0.35)";
  roundRect(g, cx, wy + 126, 170, 5, 2.5);
  g.fill();
  roundRect(g, cx, wy + 136, 128, 5, 2.5);
  g.fill();

  // call-to-action pill, circled in highlighter with a cursor on it
  const bx = cx, by = wy + 154, bw = 92, bh = 24;
  g.fillStyle = marker;
  roundRect(g, bx, by, bw, bh, 12);
  g.fill();
  text(g, "Let's talk  →", bx + bw / 2, by + 16, `700 11px ${display}`, ink, "center");
  g.strokeStyle = marker;
  g.lineWidth = 1.4;
  g.beginPath();
  g.ellipse(bx + bw / 2 + 2, by + bh / 2, bw / 2 + 12, bh / 2 + 8, -0.06, 0.25, Math.PI * 2 + 0.05);
  g.stroke();
  cursor(g, bx + bw - 14, by + 14, chalk, ink);

  // image placeholder, right column: the classic wireframe box with a cross
  const px = wx + 236, py = wy + 34, pw = ww - 236 - 18, ph = 128;
  g.setLineDash([4, 3]);
  g.strokeStyle = "rgb(247 247 244 / 0.75)";
  g.lineWidth = 1.2;
  g.strokeRect(px, py, pw, ph);
  g.setLineDash([]);
  line(g, px, py, px + pw, py + ph, "rgb(247 247 244 / 0.3)", 1);
  line(g, px + pw, py, px, py + ph, "rgb(247 247 244 / 0.3)", 1);
  text(g, "your product here", px + pw / 2, py + ph / 2 + 5, `600 17px ${hand}`, chalk, "center");
  // three small cards under it
  const cw = (pw - 12) / 3;
  for (let k = 0; k < 3; k++) {
    g.strokeStyle = "rgb(247 247 244 / 0.55)";
    g.lineWidth = 1;
    roundRect(g, px + k * (cw + 6), py + ph + 10, cw, 26, 4);
    g.stroke();
  }

  // margin notes under the window
  text(g, "wireframe_v3_FINAL_final.fig", wx + 2, DH - 30, `500 8.5px ${mono}`, "rgb(247 247 244 / 0.6)");
  text(g, "tear responsibly ✂", DW - 26, DH - 26, `600 19px ${hand}`, marker, "right");

  return tex;
}

function line(g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string, w: number) {
  g.strokeStyle = color;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
}

function arrowHead(g: CanvasRenderingContext2D, x: number, y: number, dir: 1 | -1, color: string) {
  g.strokeStyle = color;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x - dir * 4, y - 3);
  g.lineTo(x, y);
  g.lineTo(x - dir * 4, y + 3);
  g.stroke();
}

function text(
  g: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  font: string,
  color: string,
  align: CanvasTextAlign = "left",
  tracking = 0,
) {
  g.font = font;
  g.fillStyle = color;
  g.textAlign = align;
  g.letterSpacing = `${tracking}px`;
  g.fillText(s, x, y);
  g.letterSpacing = "0px";
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

function cursor(g: CanvasRenderingContext2D, x: number, y: number, fill: string, stroke: string) {
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x, y + 15);
  g.lineTo(x + 4, y + 11.5);
  g.lineTo(x + 7, y + 18);
  g.lineTo(x + 9.5, y + 17);
  g.lineTo(x + 6.5, y + 10.5);
  g.lineTo(x + 11.5, y + 10.5);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = stroke;
  g.lineWidth = 1.2;
  g.stroke();
}
