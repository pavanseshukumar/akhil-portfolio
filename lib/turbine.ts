// A small knowledge graph of textbook wind turbine parts, for illustration only.
export type Part = { id: string; label: string; wide: [number, number]; tall: [number, number] };
export type Link = { from: string; to: string; verb: string };

// Places are percentages of the stage: one set for a roomy stage, one for a phone's.
export const parts: Part[] = [
  { id: "blade", label: "Blades", wide: [13, 9], tall: [14, 7] },
  { id: "hub", label: "Hub", wide: [13, 32], tall: [14, 31] },
  { id: "shaft", label: "Main shaft", wide: [38, 41], tall: [49, 30] },
  { id: "gearbox", label: "Gearbox", wide: [63, 29], tall: [84, 16] },
  { id: "generator", label: "Generator", wide: [87, 41], tall: [86, 40] },
  { id: "mainbearing", label: "Main bearing", wide: [38, 65], tall: [38, 61] },
  { id: "nacelle", label: "Nacelle", wide: [65, 57], tall: [63, 69] },
  { id: "tower", label: "Tower", wide: [63, 80], tall: [66, 89] },
  { id: "foundation", label: "Foundation", wide: [36, 90], tall: [37, 92] },
  { id: "gfrp", label: "Glass fibre", wide: [48, 9], tall: [52, 7] },
  { id: "42crmo4", label: "42CrMo4 steel", wide: [13, 57], tall: [14, 54] },
  { id: "steel", label: "S355 steel", wide: [88, 71], tall: [89, 77] },
  { id: "concrete", label: "Concrete", wide: [12, 82], tall: [12, 81] },
];

export const links: Link[] = [
  { from: "blade", to: "hub", verb: "turn" },
  { from: "hub", to: "shaft", verb: "turns" },
  { from: "shaft", to: "gearbox", verb: "drives" },
  { from: "gearbox", to: "generator", verb: "drives" },
  { from: "mainbearing", to: "shaft", verb: "supports" },
  { from: "nacelle", to: "mainbearing", verb: "holds" },
  { from: "nacelle", to: "gearbox", verb: "holds" },
  { from: "nacelle", to: "generator", verb: "holds" },
  { from: "nacelle", to: "tower", verb: "sits on" },
  { from: "tower", to: "foundation", verb: "stands on" },
  { from: "blade", to: "gfrp", verb: "are made of" },
  { from: "shaft", to: "42crmo4", verb: "is made of" },
  { from: "tower", to: "steel", verb: "is made of" },
  { from: "foundation", to: "concrete", verb: "is made of" },
];

// Each question follows `path` through the graph, link by link, and finds `found`.
export type Ask = { question: string; answer: string; path: [string, string][]; found: string[] };
export const asks: Ask[] = [
  {
    question: "What turns the generator?",
    answer: "The wind turns the blades. The motion passes through the hub, the main shaft and the gearbox to the generator.",
    path: [["blade", "hub"], ["hub", "shaft"], ["shaft", "gearbox"], ["gearbox", "generator"]],
    found: ["blade", "hub", "shaft", "gearbox"],
  },
  {
    question: "What is the main shaft made of?",
    answer: "42CrMo4 steel.",
    path: [["shaft", "42crmo4"]],
    found: ["42crmo4"],
  },
  {
    question: "What suffers if the main bearing fails?",
    answer: "The main shaft it supports, then the gearbox and the generator the shaft drives.",
    path: [["mainbearing", "shaft"], ["shaft", "gearbox"], ["gearbox", "generator"]],
    found: ["shaft", "gearbox", "generator"],
  },
  {
    question: "What is inside the nacelle?",
    answer: "The nacelle is the housing on top of the tower. It holds the main bearing, the gearbox and the generator.",
    path: [["nacelle", "mainbearing"], ["nacelle", "gearbox"], ["nacelle", "generator"]],
    found: ["mainbearing", "gearbox", "generator"],
  },
  {
    question: "What does the tower stand on?",
    answer: "A foundation made of concrete.",
    path: [["tower", "foundation"], ["foundation", "concrete"]],
    found: ["foundation", "concrete"],
  },
];

export const partById = Object.fromEntries(parts.map((p) => [p.id, p]));
const at = (a: string, b: string) => links.findIndex((l) => l.from === a && l.to === b);

// What lights up: link numbers in the order they are followed, the parts they touch, and which of those are the answer.
export function follow(ask: number, part: string) {
  const steps = part ? links.flatMap((l, i) => (l.from === part || l.to === part ? [i] : [])) : asks[ask].path.map(([a, b]) => at(a, b));
  const on = new Set(steps.flatMap((i) => [links[i].from, links[i].to]));
  return { steps, on, found: part ? new Set([part]) : new Set(asks[ask].found) };
}

const spot = (p: Part, w: number, h: number) => (w / h < 0.78 ? p.tall : p.wide);
const sheetWidth = (w: number, h: number) => Math.min(w * 0.115, h * 0.08, Math.max(h * 0.056, w * 0.1));
export const GROW = 1.18, SHRINK = 0.86; // a sheet on the path, and one off it

// Where the sheets go on a stage of w by h pixels, as percentages, and how wide they are. The page and the 3D scene both use this.
// A roomy stage shows every part. A narrow one (`focus`) shows only the parts the answer touches, large and in reading order.
export type Layout = { focus: boolean; wide: number; at: Record<string, [number, number]> };
export function layout(ask: number, part: string, w: number, h: number): Layout {
  if (w >= 560) return { focus: false, wide: sheetWidth(w, h), at: Object.fromEntries(parts.map((p) => [p.id, spot(p, w, h)])) };
  const { steps } = follow(ask, part), used = steps.map((i) => links[i]);
  const NAME = 34, GAP = 8, TOP = 6, at: Layout["at"] = {};
  const chain = used.every((l, i) => !i || l.from === used[i - 1].to);
  if (chain) {
    // A path: down the stage, from side to side.
    const ids = [used[0].from, ...used.map((l) => l.to)], n = ids.length;
    const tall = Math.min(w * 0.25 * 1.414, (2 * (h - TOP - NAME) - (n - 1) * (NAME + GAP)) / (n + 1));
    const step = Math.min(tall * 1.2, (h - TOP - NAME - tall) / (n - 1)), top = (h + TOP - NAME - step * (n - 1)) / 2;
    ids.forEach((id, i) => { at[id] = [i % 2 ? 79 : 21, ((top + step * i) / h) * 100]; });
    return { focus: true, wide: tall / 1.414 / GROW, at };
  }
  // One part and everything linked to it: the part on the left, the rest down the right.
  const hub = part || used[0].from, m = used.length, order = [...used];
  if (m === 3) order.sort((a, b) => b.verb.replace(/^is /, "").length - a.verb.replace(/^is /, "").length).push(order.splice(1, 1)[0]);
  const tall = Math.min(w * 0.2 * 1.414, (h - TOP) / m - NAME - GAP), step = Math.min(tall * 1.9, tall + NAME + GAP + (h - TOP - m * (tall + NAME + GAP)) / m), mid = (h + TOP - NAME) / 2;
  at[hub] = [21, (mid / h) * 100];
  order.forEach((l, i) => { at[l.from === hub ? l.to : l.from] = [79, ((mid + (i - (m - 1) / 2) * step) / h) * 100]; });
  return { focus: true, wide: tall / 1.414 / GROW, at };
}
