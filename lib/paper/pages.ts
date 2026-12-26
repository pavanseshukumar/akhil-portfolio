import { projects } from "@/app/data";
import { rng } from "../rng";

// Draws every sheet's print into one texture: 16 pages in a 4 by 4 grid.
// 0 to 7 are made-up engineering paperwork, 8 to 14 the seven project sketches, 15 a marked-up note.
export const GRID = 4;
export const FIRST_PLOT = 8;
const INK = "#14245e", SOFT = "#8c98c4", MARK = "#ffd21f", BLUE = "#2b5fe8", RED = "#e2382b";
const W = 500, H = 707;
type C = CanvasRenderingContext2D;

const line = (c: C, x1: number, y1: number, x2: number, y2: number, w = 2, col = INK) => {
  c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
};
const bar = (c: C, x: number, y: number, w: number, h: number, col = SOFT) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const disc = (c: C, x: number, y: number, r: number, col: string) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const ring = (c: C, x: number, y: number, r: number, w = 3, col = INK) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); };

function text(c: C, r: () => number, x: number, y: number, w: number, rows: number, gap = 17) {
  for (let i = 0; i < rows; i++) {
    let at = x;
    const end = x + w * (i === rows - 1 ? 0.55 : 0.9 + r() * 0.1);
    while (at < end) {
      const n = Math.min(12 + r() * 46, end - at);
      if (n > 6) bar(c, at, y + i * gap, n, 6);
      at += n + 7;
    }
  }
}
function table(c: C, r: () => number, x: number, y: number, w: number, cols: number, rows: number, h = 30) {
  bar(c, x, y, w, h, "#dde4fb");
  for (let i = 0; i <= rows; i++) line(c, x, y + i * h, x + w, y + i * h, 1.5, SOFT);
  for (let i = 0; i <= cols; i++) line(c, x + (w / cols) * i, y, x + (w / cols) * i, y + rows * h, 1.5, SOFT);
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) bar(c, x + (w / cols) * i + 10, y + j * h + h / 2 - 3, (w / cols - 20) * (0.4 + r() * 0.6), 7, j ? INK : SOFT);
}
const title = (c: C, w = 230) => { bar(c, 48, 56, w, 18, INK); bar(c, 48, 86, w * 0.6, 9); bar(c, 392, 52, 60, 44, "#dde4fb"); };

const paperwork: ((c: C, r: () => number) => void)[] = [
  (c, r) => { title(c, 270); table(c, r, 48, 150, 404, 2, 4); table(c, r, 48, 315, 404, 5, 3); table(c, r, 48, 450, 404, 3, 3); ring(c, 390, 610, 40, 4, BLUE); bar(c, 366, 604, 48, 11, BLUE); text(c, r, 48, 592, 220, 3); },
  (c, r) => { title(c); text(c, r, 48, 150, 404, 9); text(c, r, 48, 330, 404, 7); text(c, r, 48, 480, 404, 9); },
  (c, r) => { // bearing drawing
    line(c, 24, 24, 476, 24); line(c, 476, 24, 476, 683); line(c, 476, 683, 24, 683); line(c, 24, 683, 24, 24);
    for (const q of [150, 112, 66]) ring(c, 250, 250, q, 3);
    for (let i = 0; i < 12; i++) ring(c, 250 + Math.cos(i * 0.5236) * 131, 250 + Math.sin(i * 0.5236) * 131, 15, 2.5);
    line(c, 70, 250, 430, 250, 1.2, BLUE); line(c, 250, 70, 250, 430, 1.2, BLUE); line(c, 100, 445, 400, 445, 1.5, BLUE); bar(c, 222, 438, 56, 14, "#fff"); bar(c, 230, 441, 40, 8, BLUE);
    table(c, r, 250, 560, 226, 2, 4, 30.75); text(c, r, 48, 575, 170, 4); },
  (c, r) => { title(c, 190); text(c, r, 48, 140, 404, 4); line(c, 60, 250, 60, 470); line(c, 60, 470, 450, 470); c.strokeStyle = BLUE; c.lineWidth = 5; c.beginPath(); for (let i = 0; i <= 38; i++) c.lineTo(62 + i * 10, 440 - i * 3.6 - Math.sin(i / 3) * 24 - r() * 12); c.stroke(); text(c, r, 48, 510, 404, 7); },
  (c, r) => { title(c, 160); for (let i = 0; i < 9; i++) { const y = 150 + i * 54; line(c, 50, y, 72, y, 2.5); line(c, 72, y, 72, y + 22, 2.5); line(c, 72, y + 22, 50, y + 22, 2.5); line(c, 50, y + 22, 50, y, 2.5); if (r() > 0.35) { line(c, 53, y + 10, 61, y + 19, 4, BLUE); line(c, 61, y + 19, 78, y - 6, 4, BLUE); } text(c, r, 92, y + 1, 350, 2, 15); } },
  (c, r) => { // blade drawing
    title(c, 210); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(56, 300); c.bezierCurveTo(130, 205, 220, 262, 446, 306); c.bezierCurveTo(300, 330, 150, 350, 56, 300); c.stroke(); for (let i = 1; i < 7; i++) line(c, 60 + i * 52, 262 + i * 5, 60 + i * 52, 334 - i * 3, 1.3, BLUE); line(c, 56, 390, 446, 390, 1.5, BLUE); bar(c, 220, 384, 62, 13, "#fff"); bar(c, 228, 386, 46, 9, BLUE); table(c, r, 48, 450, 404, 4, 5); },
  (c, r) => { bar(c, 48, 60, 90, 60, "#dde4fb"); text(c, r, 300, 62, 150, 4); text(c, r, 48, 190, 404, 6); text(c, r, 48, 320, 404, 8); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(54, 560); c.bezierCurveTo(90, 490, 110, 610, 140, 545); c.bezierCurveTo(160, 510, 170, 590, 230, 548); c.stroke(); bar(c, 48, 590, 160, 7); },
  (c, r) => { title(c, 240); table(c, r, 48, 140, 404, 6, 16, 29); text(c, r, 48, 628, 404, 2); },
];

// The same seven ideas as the project list. Sketches, not results.
const plots: ((c: C, r: () => number) => void)[] = [
  (c) => { c.fillStyle = "#dbe4ff"; c.beginPath(); c.moveTo(60, 600); for (let i = 0; i <= 60; i++) c.lineTo(60 + i * 6.4, 600 - Math.pow(i / 60, 0.17) * 440 * (i ? 1 : 0)); c.lineTo(444, 600); c.fill(); c.strokeStyle = BLUE; c.lineWidth = 12; c.beginPath(); c.moveTo(60, 600); for (let i = 1; i <= 60; i++) c.lineTo(60 + i * 6.4, 600 - Math.pow(i / 60, 0.17) * 440); c.stroke(); c.setLineDash([10, 12]); line(c, 60, 600, 444, 160, 3, SOFT); c.setLineDash([]); },
  (c, r) => { for (let i = 0; i < 70; i++) { const u = r(); disc(c, 70 + u * 366, 560 - u * 330 + (r() - 0.5) * 170, 8 + r() * 5, i % 6 ? BLUE : MARK); } line(c, 60, 572, 444, 222, 9, INK); },
  (c) => { for (let i = 0; i < 16; i++) { const h = 180 + Math.sin(i / 2.2) * 110 + (i % 3) * 26; bar(c, 60 + i * 24.4, 600 - h, 16, h, i % 7 > 4 ? MARK : BLUE); } c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); for (let i = 0; i <= 60; i++) c.lineTo(60 + i * 6.4, 600 - 235 - Math.sin(i / 8.8) * 110); c.stroke(); },
  (c) => { const p = [[100, 200], [250, 160], [400, 215], [140, 380], [300, 340], [410, 420], [100, 560], [270, 540], [400, 580]]; [[0, 3], [1, 4], [3, 4], [4, 5], [2, 5], [4, 7], [6, 7], [7, 8], [0, 1]].forEach(([a, b], i) => line(c, p[a][0], p[a][1], p[b][0], p[b][1], i === 2 ? 16 : 5, i === 2 ? MARK : SOFT)); p.forEach(([x, y], i) => disc(c, x, y, 30, i === 3 || i === 4 ? INK : BLUE)); },
  (c, r) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 10; j++) { const v = r(); c.globalAlpha = v > 0.82 ? 1 : 0.12 + v * 0.8; bar(c, 58 + i * 49, 140 + j * 47, 43, 41, v > 0.82 ? MARK : BLUE); } c.globalAlpha = 1; },
  (c, r) => { [[150, 230, 60], [310, 330, 84], [390, 200, 44], [180, 480, 56], [380, 540, 48]].forEach(([x, y, s]) => { for (let i = 0; i < s * 1.1; i++) { const a = r() * 6.28, d = Math.pow(r(), 0.8) * s; c.globalAlpha = 0.75; disc(c, x + Math.cos(a) * d, y + Math.sin(a) * d, 4 + r() * 5, BLUE); } c.globalAlpha = 1; ring(c, x, y, s * 1.12, 5, INK); disc(c, x, y, 11, MARK); }); },
  (c, r) => { const f = (i: number) => 370 - Math.sin(i / 9) * 130; for (let i = 0; i <= 64; i++) disc(c, 58 + i * 6, f(i) + (r() - 0.5) * 170, 6.5, "#9db4f5"); c.strokeStyle = MARK; c.lineWidth = 22; c.beginPath(); for (let i = 0; i <= 64; i++) c.lineTo(58 + i * 6, f(i)); c.stroke(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); },
];

export function drawPages(cell: number, font: string) {
  const canvas = document.createElement("canvas");
  canvas.width = GRID * cell;
  canvas.height = Math.round(GRID * cell * (H / W));
  const c = canvas.getContext("2d")!;
  const k = cell / W;
  const all = [...paperwork, ...plots, (q: C, r: () => number) => { title(q); bar(q, 44, 252, 390, 24, MARK); text(q, r, 48, 150, 404, 24); ring(q, 250, 470, 60, 5, RED); }];
  all.forEach((draw, i) => {
    c.setTransform(k, 0, 0, k, (i % GRID) * cell, Math.floor(i / GRID) * cell * (H / W));
    c.save();
    c.beginPath();
    c.rect(0, 0, W, H);
    c.clip();
    bar(c, 0, 0, W, H, "#ffffff");
    c.lineCap = c.lineJoin = "round";
    draw(c, rng(i * 97 + 5));
    const plot = projects[i - FIRST_PLOT];
    if (plot) {
      c.fillStyle = INK;
      c.font = `800 38px ${font}`;
      const words = plot.title.split(" "), rows = [""];
      for (const w of words) {
        const last = rows.length - 1, next = `${rows[last]} ${w}`.trim();
        if (c.measureText(next).width > 400 && rows[last]) rows.push(w);
        else rows[last] = next;
      }
      rows.forEach((l, k) => c.fillText(l, 48, 66 + k * 42));
    }
    c.restore();
  });
  return canvas;
}
