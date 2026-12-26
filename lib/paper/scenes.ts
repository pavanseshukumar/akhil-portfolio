import { GROW, parts, SHRINK } from "../turbine";
import { chosen } from "./store";

// Each scene says where sheet i is: position, rotation, size, fold (0 flat, 1 paper plane), highlight and bend.
export type Sheet = { p: [number, number, number]; q: [number, number, number, number]; s: number; fold: number; tint: number; bend: number };
// The part of the screen a scene belongs to, in world units at z = 0, plus how far through it we have scrolled.
export type Box = { x: number; y: number; w: number; h: number; q: number };
export type World = { t: number; w: number; h: number; small: boolean; stack: boolean; flat: boolean; n: number; pick: number[]; graph: number; lift: number[]; found: number[]; focus: boolean; sheet: number; spots: [number, number][] };
export type SceneName = "storm" | "minutes" | "land" | "turbine" | "library" | "pile" | "stairs" | "projects" | "sea" | "planes";

type V = [number, number, number];
const TAU = Math.PI * 2;
export const PROJECT_SHEET = 20; // sheets 20 to 26 carry the project sketches
const hash = (i: number, k: number) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const norm = (v: V): V => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// Rotation that turns the print side to face `n` with the top edge towards `up`.
function face(s: Sheet, n: V, up: V) {
  const z = norm(n), x = norm(cross(up, z)), y = cross(z, x);
  const [a, b, c, d, e, f, g, h, i] = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
  const tr = a + e + i;
  if (tr > 0) { const k = 0.5 / Math.sqrt(tr + 1); s.q = [(h - f) * k, (c - g) * k, (d - b) * k, 0.25 / k]; }
  else if (a > e && a > i) { const k = 2 * Math.sqrt(1 + a - e - i); s.q = [0.25 * k, (b + d) / k, (c + g) / k, (h - f) / k]; }
  else if (e > i) { const k = 2 * Math.sqrt(1 + e - a - i); s.q = [(b + d) / k, 0.25 * k, (f + h) / k, (c - g) / k]; }
  else { const k = 2 * Math.sqrt(1 + i - a - e); s.q = [(c + g) / k, (f + h) / k, 0.25 * k, (d - b) / k]; }
}
function turn(s: Sheet, x: number, y: number, z: number) {
  const cx = Math.cos(x / 2), sx = Math.sin(x / 2), cy = Math.cos(y / 2), sy = Math.sin(y / 2), cz = Math.cos(z / 2), sz = Math.sin(z / 2);
  s.q = [sx * cy * cz + cx * sy * sz, cx * sy * cz - sx * cy * sz, cx * cy * sz + sx * sy * cz, cx * cy * cz - sx * sy * sz];
}
const set = (s: Sheet, x: number, y: number, z: number, size: number, bend = 0.12) => {
  s.p[0] = x; s.p[1] = y; s.p[2] = z; s.s = size; s.fold = 0; s.tint = 0; s.bend = bend;
};

// Sheets a scene does not need hang far off in the haze.
function rest(s: Sheet, i: number, w: World) {
  const a = hash(i, 1), b = hash(i, 2), c = hash(i, 3), d = hash(i, 4);
  const z = -26 - c * 26, k = (20 - z) / 20;
  set(s, ((((a + w.t * 0.004 * (0.5 + d)) % 1) - 0.5) * w.w * k * 1.35), (b - 0.5) * w.h * k * 1.3 + Math.sin(w.t * 0.3 + a * 9) * 0.6, z, 1.25, 0.25);
  turn(s, w.t * 0.2 * (d - 0.5) + a * TAU, w.t * 0.25 * (c - 0.5) + b * TAU, d * TAU);
}

function storm(s: Sheet, i: number, b: Box, w: World) {
  const a = hash(i, 1), r = hash(i, 2), v = hash(i, 3), d = hash(i, 4);
  // Near sheets fly above the name; on a wide screen a few cross in front of it.
  const front = i % (w.stack ? 60 : 24) === 0, cross = !w.stack && !w.flat && i % 240 === 0, high = w.small || w.flat;
  const R = w.w * (0.34 + r * 0.5) + (w.small ? 2 : 0);
  const ang = a * TAU + w.t * (0.07 + d * 0.06);
  const z = cross ? 2 : front ? 3 + d * 5 : Math.sin(ang) * R * 0.6 - Math.max(12.5, w.w * 0.53);
  const k = (20 - z) / 20;
  // Keep the lower third clear for the words.
  const low = cross ? 0.02 : front ? (high ? 0.42 : 0.27) : w.small ? -0.1 : -0.17;
  const top = cross ? 0.14 : front ? (high ? 0.5 : 0.44) : 0.4;
  const y = b.y + w.h * k * (mix(low, top, v) + 0.025 * Math.sin(w.t * 0.8 + a * 20)) + Math.cos(ang) * 0.6;
  set(s, front ? (((a + w.t * 0.012 * (1 + d)) % 1) - 0.5) * w.w * k * 1.35 : Math.cos(ang) * R * k * 0.86, y, z, front ? 0.95 : 0.8 + d * 0.5, 0.34);
  turn(s, Math.sin(w.t * 0.5 + r * 9) * 0.8 + 0.3 + a * 3, ang * 1.5 + Math.sin(w.t * 0.35 + v * 9), Math.sin(w.t * 0.4 + d * 9) * 0.9);
}

function minutes(s: Sheet, i: number, b: Box, w: World) {
  if (i > 19) return rest(s, i, w);
  const cols = 5, cw = Math.min(b.w / cols, b.h / 5.9), size = cw * 0.84;
  const c = i % cols, r = Math.floor(i / cols);
  const gx = b.x + (c - 2) * cw, gy = b.y + (1.5 - r) * cw * 1.38;
  // Two neighbours in the middle stay; the other eighteen leave one after another.
  const keep = i === 7 || i === 12;
  const order = (i * 7) % 20;
  if (keep) {
    const e = smooth((b.q - 0.5) / 0.3), side = i === 7 ? -1 : 1;
    set(s, mix(gx, b.x + side * cw * 1.28, e), mix(gy, b.y, e), e * 0.6, mix(size, cw * 2.3, e), 0.06);
    turn(s, 0, Math.sin(w.t * 0.6 + i) * 0.12, -side * 0.05 * e);
    s.tint = e;
    return;
  }
  const e = clamp((b.q - 0.08 - order * 0.022) / 0.24), g = e * e;
  set(s, gx + g * (w.w * (0.6 + hash(i, 5) * 0.5) + 7), gy + g * w.h * (0.25 + hash(i, 6) * 0.9) + Math.sin(e * 5) * 0.5, g * (4 + hash(i, 7) * 6), size, 0.06 + e * 0.6);
  turn(s, e * (2 + hash(i, 8) * 5), Math.sin(w.t * 0.6 + i) * 0.12 + e * 4, -e * 3);
}

function land(s: Sheet, i: number, b: Box, w: World) {
  if (i !== 7) return rest(s, i, w);
  set(s, b.x, b.y, 0, Math.min(b.w, b.h / 1.414) * 0.98, 0);
  turn(s, 0, 0, 0);
}

function pile(s: Sheet, i: number, b: Box, w: World) {
  if (i === 7) return land(s, i, b, w);
  if (i < 30 || i > 95) return rest(s, i, w);
  const a = hash(i, 1) * TAU, out = 0.4 + hash(i, 2) * 0.16;
  const z = -0.6 - hash(i, 3) * 3.5, k = (20 - z) / 20;
  // Spill to the right and below; the questions sit on the left, or above on a phone.
  const ex = Math.cos(a), ey = Math.sin(a);
  const left = !w.stack && ex < 0 ? 0.62 : 1, over = w.stack && ey > 0 ? 0.72 : 1;
  set(s, (b.x + ex * b.w * out * left) * k, (b.y + ey * b.h * out * over) * k, z, w.small ? 1.3 : w.stack ? 1.6 : 2.3, 0.12);
  turn(s, (hash(i, 4) - 0.5) * 0.35, (hash(i, 5) - 0.5) * 0.35, hash(i, 6) * TAU);
}

/* The turbine: a windmill whose sheets come apart into one small pile per part, linked by the page's own lines */
const BASE = 5.5, TOWER_Z = -1.35, YAW = 0.4, CY = Math.cos(YAW), SY = Math.sin(YAW);
const swing = (v: V): V => [v[0] * CY + v[2] * SY, v[1], v[2] * CY - v[0] * SY];

// Units and hub position. The nose points along +z before turning.
function frame(b: Box) {
  const u = Math.min(b.h / 9.5, b.w / 6.9), hub: V = [b.x + u * 0.25, b.y + u * 1.05, 0];
  const at = (v: V): V => { const p = swing(v); return [hub[0] + p[0] * u, hub[1] + p[1] * u, p[2] * u]; };
  return { u, hub, at };
}
const pow = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);

// Which stretch of the sheets builds what, and which parts are cut from it.
const cuts: [number, number, string[]][] = [
  [0, 0.4, ["blade", "gfrp"]],
  [0.4, 0.45, ["hub"]],
  [0.45, 0.6, ["nacelle", "gearbox", "generator", "shaft", "mainbearing", "42crmo4"]],
  [0.6, 0.86, ["tower", "steel"]],
  [0.86, 0.95, ["foundation", "concrete"]],
];
const PILE = 5;
let cutFor = 0, cut = new Map<number, [number, number]>();
function partOf(i: number, n: number) {
  if (cutFor !== n) {
    cutFor = n;
    cut = new Map();
    for (const [lo, hi, ids] of cuts) for (let m = 0; m < PILE * ids.length; m++) {
      cut.set(Math.ceil(lo * n) + Math.floor((m * (hi - lo) * n * 0.98) / (PILE * ids.length)), [parts.findIndex((p) => p.id === ids[m % ids.length]), Math.floor(m / ids.length)]);
    }
  }
  return cut.get(i);
}

function windmill(s: Sheet, i: number, b: Box, w: World) {
  const { u, hub, at } = frame(b), f = i / w.n;
  if (f < 0.4) {
    // Each blade is three rows of shingled sheets: narrow at the root, widest near it, slim at the tip.
    const blade = i % 3, k = Math.floor(i / 3), along = k / (w.n * 0.4 / 3), row = (k % 3) - 1;
    const d = 0.5 + along * 2.95, th = (blade / 3) * TAU + w.t * 0.42;
    const wide = along < 0.16 ? mix(0.3, 0.8, smooth(along / 0.16)) : mix(0.8, 0.2, (along - 0.16) / 0.84);
    const ax: V = [Math.cos(th), Math.sin(th), 0], cr: V = [-Math.sin(th), Math.cos(th), 0];
    const off = (row * 0.31 + 0.12) * wide, tw = 0.24 * (1 - along) + 0.05;
    set(s, ...at([ax[0] * d + cr[0] * off, ax[1] * d + cr[1] * off, 0.3 - off * tw]), u * Math.max(0.17, wide * 0.52), 0.02);
    face(s, swing([cr[0] * tw + ax[0] * 0.1, cr[1] * tw + ax[1] * 0.1, 1]), swing(ax));
  } else if (f < 0.45) {
    const a = hash(i, 1) * TAU, e = hash(i, 2) * 1.5, n: V = [Math.cos(a) * Math.sin(e), Math.sin(a) * Math.sin(e), Math.cos(e)];
    set(s, ...at([n[0] * 0.38, n[1] * 0.38, 0.12 + n[2] * 0.5]), u * 0.27, 0.08);
    face(s, swing(n), swing([0.01, 1, 0.1]));
  } else if (f < 0.6) {
    const per = 12, j = i - Math.ceil(w.n * 0.45), rings = Math.floor((w.n * 0.15) / per), r = Math.floor(j / per);
    if (r >= rings) return rest(s, i, w);
    const a = ((j % per) / per) * TAU, step = 2.9 / rings;
    set(s, ...at([0.56 * pow(Math.cos(a), 0.7), 0.54 * pow(Math.sin(a), 0.7), -0.16 - step * (r + 0.5)]), u * Math.max(0.34, step / 1.3), 0.03);
    face(s, swing([pow(Math.cos(a), 1.3), pow(Math.sin(a), 1.3), -0.08]), swing([0, 0.001, 1]));
  } else if (f < 0.86) {
    const per = 8, j = i - Math.ceil(w.n * 0.6), rings = Math.floor((w.n * 0.26) / per), r = Math.floor(j / per);
    if (r >= rings) return rest(s, i, w);
    const up = r / (rings - 1), a = (((j % per) + (r % 2) * 0.5) / per) * TAU, rad = mix(0.4, 0.23, up), n: V = [Math.sin(a), 0, Math.cos(a)], c = at([0, 0, TOWER_Z]);
    set(s, c[0] + n[0] * rad * u, hub[1] - mix(BASE, 0.76, up) * u, c[2] + n[2] * rad * u, u * mix(0.38, 0.27, up) * (w.small ? 1.15 : 1), 0.02);
    face(s, [n[0], 0.05, n[2]], [0, 1, 0]);
  } else if (f < 0.95) {
    const a = hash(i, 1) * TAU, d = (0.35 + Math.sqrt(hash(i, 2)) * 0.85) * u, c = at([0, 0, TOWER_Z]);
    set(s, c[0] + Math.cos(a) * d, hub[1] - BASE * u + hash(i, 3) * 0.1, c[2] + Math.sin(a) * d, u * 0.4, 0.04);
    face(s, [0, 1, 0.45], [Math.cos(a), 0, Math.sin(a)]);
  } else rest(s, i, w);
}

const next: Sheet = { p: [0, 0, 0], q: [0, 0, 0, 1], s: 1, fold: 0, tint: 0, bend: 0 };
const away: Sheet = { p: [0, 0, 0], q: [0, 0, 0, 1], s: 1, fold: 0, tint: 0, bend: 0 };
function turbine(s: Sheet, i: number, b: Box, w: World) {
  windmill(s, i, b, w);
  const e = smooth(w.graph * 1.5 - hash(i, 9) * 0.5);
  if (e <= 0) return;
  const mine = partOf(i, w.n);
  if (!mine) {
    // The rest falls back into the haze before it spreads out, clear of the words.
    rest(next, i, w);
    const from = 20 / (20 - s.p[2]), to = 20 / (20 - next.p[2]), z = mix(s.p[2], next.p[2], smooth(e * 1.7)), out = smooth((e - 0.45) / 0.55), k = (20 - z) / 20;
    const x = mix(s.p[0] * from, next.p[0] * to, out) * k, y = mix(s.p[1] * from, next.p[1] * to, out) * k;
    blend(s, next, e, i);
    s.p[0] = x; s.p[1] = y; s.p[2] = z;
    return;
  } else {
    // Parts on the path come forward; the others hang back in the haze at the same spot on screen.
    const [k, m] = mine, [px, py] = w.spots[k], up = w.focus ? 1 : w.lift[k], z = mix(-9, 0.4, up) - m * 0.05, far = (20 - z) / 20;
    const size = w.sheet * mix(SHRINK, GROW, up) * (m ? 0.96 : 1), r = m ? 0.07 * size : 0;
    set(next, (b.x + (px / 100 - 0.5) * b.w + (hash(i, 5) - 0.5) * r) * far, (b.y + (0.5 - py / 100) * b.h + (hash(i, 6) - 0.5) * r) * far, z, size * far, 0.02);
    turn(next, 0, 0, m ? (hash(i, 7) - 0.5) * 0.34 : 0);
    next.tint = w.found[k];
    // On a narrow stage a part that isn't in the answer leaves altogether.
    if (w.focus && w.lift[k] < 1) {
      rest(away, i, w);
      blend(next, away, smooth(1 - w.lift[k]), i);
    }
  }
  blend(s, next, e, i);
}

// Moves sheet `a` part of the way to `b`, along a loose arc.
export function blend(a: Sheet, b: Sheet, q: number, i: number) {
  const arc = Math.sin(q * Math.PI), sg = a.q[0] * b.q[0] + a.q[1] * b.q[1] + a.q[2] * b.q[2] + a.q[3] * b.q[3] < 0 ? -1 : 1;
  for (let j = 0; j < 3; j++) a.p[j] += (b.p[j] - a.p[j]) * q;
  a.p[1] += arc * (((i * 0.37) % 1) - 0.35) * 3;
  a.p[2] += arc * (((i * 0.73) % 1) - 0.4) * 5;
  let l = 0;
  for (let j = 0; j < 4; j++) { a.q[j] += (b.q[j] * sg - a.q[j]) * q; l += a.q[j] * a.q[j]; }
  l = Math.sqrt(l) || 1;
  for (let j = 0; j < 4; j++) a.q[j] /= l;
  a.s += (b.s - a.s) * q;
  a.fold += (b.fold - a.fold) * q;
  a.tint += (b.tint - a.tint) * q;
  a.bend += (b.bend - a.bend) * q + arc * 0.25;
}

// The names on the windmill before it comes apart: where each points, and which way it hangs.
export const names: [string, "up" | "right" | "left", (b: Box) => V][] = [
  ["Nacelle", "up", (b) => frame(b).at([0, 0.56, -2])],
  ["Tower", "right", (b) => { const { u, hub, at } = frame(b), c = at([0, 0, TOWER_Z]); return [c[0] + 0.3 * u, hub[1] - 2.6 * u, c[2]]; }],
  ["Foundation", "right", (b) => { const { u, hub, at } = frame(b), c = at([0, 0, TOWER_Z]); return [c[0] + u, hub[1] - (BASE - 0.1) * u, c[2]]; }],
];

function library(s: Sheet, i: number, b: Box, w: World) {
  // A corridor lined with paper on all four sides; scrolling walks you down it.
  const per = w.small ? 14 : 22, ringNo = Math.floor(i / per), rings = Math.floor(w.n / per);
  if (ringNo >= rings) return rest(s, i, w);
  const long = rings * 1.95, k = i % per;
  const z = 17 - ((ringNo * 1.95 - b.q * long * 0.8 - w.t * 0.35 + long * 8) % long);
  const halfW = w.small ? 4.7 : 8.4, halfH = w.small ? 6.6 : 5.6;
  const sideCount = per / 2 - (w.small ? 2 : 5);
  const wall = k < sideCount ? 0 : k < sideCount * 2 ? 1 : 2;
  if (wall < 2) {
    const j = k % sideCount, sx = wall ? 1 : -1;
    set(s, sx * halfW, b.y + ((j + 0.5) / sideCount - 0.5) * halfH * 2, z, 1.28, 0.03);
    face(s, [-sx, 0, 0.35], [0, 1, 0]);
  } else {
    const m = per - sideCount * 2, j = k - sideCount * 2, up = j % 2 ? 1 : -1, across = (Math.floor(j / 2) + 0.5) / Math.ceil(m / 2) - 0.5;
    set(s, across * halfW * 1.9, b.y + up * halfH, z, 1.28, 0.03);
    face(s, [0, -up, 0.35], [0, 0, 1]);
  }
  // Near the end, the page you wanted comes off the shelf.
  if (i === 7) {
    const e = smooth((b.q - 0.55) / 0.28);
    if (e > 0) {
      // Down along the wall first, then across, so it never passes over the words.
      const from = [...s.p] as V, across = smooth((e - 0.45) / 0.55), down = smooth(e * 2);
      set(s, mix(from[0], 0, across), mix(from[1], b.y - w.h * (w.small ? 0.33 : 0.3), down), mix(from[2], 2, e), mix(1.28, 1.9, e), 0.05);
      turn(s, -0.2, Math.sin(w.t * 0.7) * 0.25, 0.06);
    }
  }
  s.tint = i === 7 ? 1 : 0;
}

function stairs(s: Sheet, i: number, b: Box, w: World) {
  if (i > 60) return rest(s, i, w);
  const j = i - 14 - b.q * 32, a = (j / 8) * TAU, R = Math.min(b.w * 0.36, b.h * 0.34);
  const main = (i - 14) % 8 === 0 && i >= 14 && i <= 46, near = main ? smooth(1 - Math.abs(j) / 1.6) : 0;
  const n: V = [Math.sin(a), 0, Math.cos(a)];
  const y = b.y - b.h * 0.04 + j * b.h * 0.05;
  // On a phone the words are underneath, so steps shrink away before they reach them.
  const size = R * mix(0.5, 0.8, near) * (w.stack ? smooth((y - b.y + b.h * 0.5) / (b.h * 0.16)) : 1);
  set(s, b.x + n[0] * R, y, n[2] * R - R * 0.4 + near * 1.2, size, 0.04);
  face(s, [n[0] * 0.35, mix(0.85, 0.35, near), 0.5 + near * 0.8], [-n[0], 0.9 * near, -n[2] + 0.001]);
  s.tint = main ? 0.25 + 0.75 * near : 0;
}

function projects(s: Sheet, i: number, b: Box, w: World) {
  const k = i - PROJECT_SHEET;
  if (k < 0 || k > 6) return rest(s, i, w);
  // Half way round, a sheet slips from one end of the row to the other; it is gone for that moment.
  const seen = clamp((3.5 - Math.abs(w.pick[k])) * 4);
  if (!w.flat) {
    // One sheet in front, its neighbours peeking in from the sides.
    const d = w.pick[k], a = Math.min(1, Math.abs(d)), back = w.stack ? 0.06 : 0.16, wide = Math.min(b.h * 0.94, b.w * 1.1) / 1.414;
    set(s, b.x + d * wide * 1.07, b.y - a * wide * 0.05, -a * 0.4, wide * (1 - a * back) * seen, 0.03 + a * 0.05);
    turn(s, Math.sin(w.t * 0.5 + k) * 0.03, Math.sin(w.t * 0.4 + k) * 0.05 + Math.max(-1, Math.min(1, d)) * 0.22, -Math.max(-1.5, Math.min(1.5, d)) * 0.05);
    return;
  }
  // A phone on its side: the words are next to the sheets, so the others fan out behind the front one.
  const d = Math.max(-3, Math.min(3, w.pick[k])), a = Math.abs(d), tall = Math.min(b.h * 0.84, b.w * 0.9);
  set(s, b.x + Math.sign(d) * (0.1 + a * 0.045) * b.w * clamp(a), b.y + a * b.h * 0.012, -a * 0.9, (tall / 1.414) * (1 - Math.min(a, 1) * 0.14) * seen, 0.05);
  turn(s, Math.sin(w.t * 0.5 + k) * 0.03, Math.sin(w.t * 0.4 + k) * 0.09 * (1 - Math.min(a, 1) * 0.7), -d * 0.075);
}

// A sea of paper rolling towards the horizon, its surface at the bottom of the section.
function sea(s: Sheet, i: number, b: Box, w: World) {
  const cols = w.small ? 14 : 30, c = i % cols, r = Math.floor(i / cols), rows = Math.floor(w.n / cols);
  if (r >= rows) return rest(s, i, w);
  const z = 9 - r * (w.small ? 1.25 : 1.6) , k = (20 - z) / 20, x = ((c + 0.5 + (r % 2) * 0.5) / cols - 0.5) * w.w * Math.max(1, k) * 1.35;
  const t = w.t * 0.8, wave = Math.sin(x * 0.34 + t) * 0.8 + Math.sin(z * 0.42 - t * 1.2 + x * 0.12) * 0.75;
  const dx = Math.cos(x * 0.34 + t) * 0.27 + Math.cos(z * 0.42 - t * 1.2 + x * 0.12) * 0.09, dz = Math.cos(z * 0.42 - t * 1.2 + x * 0.12) * 0.31;
  set(s, x, b.y - b.h / 2 + 1.3 + wave - Math.max(0, z) * 0.12, z, w.small ? 1.05 : 1.2, 0.05);
  face(s, [-dx + (hash(i, 1) - 0.5) * 0.3, 1, -dz + 0.12], [(hash(i, 2) - 0.5) * 1.6, 0, -1]);
  s.tint = i % 53 === 0 ? 1 : 0;
}

function planes(s: Sheet, i: number, b: Box, w: World) {
  const every = w.small ? 7 : 5;
  if (i % every) return rest(s, i, w);
  const a = hash(i, 1), r = hash(i, 2), c = hash(i, 3), d = hash(i, 4);
  const z = 4 - c * 24, k = (20 - z) / 20;
  const go = (a + w.t * (0.02 + d * 0.016)) % 1, x = (go - 0.5) * w.w * k * 1.5;
  const lift = Math.sin(go * 5 + r * 6);
  // A flock across the upper sky, clear of the words below.
  set(s, x, b.y + w.h * k * (0.08 + r * 0.42) + lift * 0.7, z, 1.15 + d * 0.5, 0);
  const slope = Math.cos(go * 5 + r * 6) * 0.32;
  face(s, [-slope * 0.6, 0.75, 0.75 + 0.3 * Math.sin(w.t + a * 20)], [1, slope, 0.12]);
  s.fold = 1;
  s.tint = chosen.email || i % (every * 9) === 0 ? 1 : 0;
}

export function place(name: SceneName, s: Sheet, i: number, b: Box, w: World) {
  switch (name) {
    case "storm": return storm(s, i, b, w);
    case "minutes": return minutes(s, i, b, w);
    case "land": return land(s, i, b, w);
    case "turbine": return turbine(s, i, b, w);
    case "library": return library(s, i, b, w);
    case "pile": return pile(s, i, b, w);
    case "stairs": return stairs(s, i, b, w);
    case "projects": return projects(s, i, b, w);
    case "sea": return sea(s, i, b, w);
    case "planes": return planes(s, i, b, w);
  }
}
