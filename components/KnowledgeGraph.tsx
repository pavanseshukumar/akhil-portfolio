"use client";

import { useEffect, useRef, useState } from "react";

type Kind = "Asset" | "Part" | "Material";
type Node = { id: string; label: string; kind: Kind };
type Edge = { from: string; to: string; rel: string };

// Textbook wind turbine parts, for illustration only.
const nodes: Node[] = [
  { id: "turbine", label: "WindTurbine", kind: "Asset" },
  { id: "rotor", label: "Rotor", kind: "Part" },
  { id: "blade", label: "Blade", kind: "Part" },
  { id: "hub", label: "Hub", kind: "Part" },
  { id: "pitch", label: "PitchBearing", kind: "Part" },
  { id: "nacelle", label: "Nacelle", kind: "Part" },
  { id: "gearbox", label: "Gearbox", kind: "Part" },
  { id: "generator", label: "Generator", kind: "Part" },
  { id: "mainbearing", label: "MainBearing", kind: "Part" },
  { id: "shaft", label: "MainShaft", kind: "Part" },
  { id: "yaw", label: "YawSystem", kind: "Part" },
  { id: "tower", label: "Tower", kind: "Part" },
  { id: "foundation", label: "Foundation", kind: "Part" },
  { id: "gfrp", label: "GlassFibreEpoxy", kind: "Material" },
  { id: "steel", label: "S355_Steel", kind: "Material" },
  { id: "42crmo4", label: "42CrMo4", kind: "Material" },
  { id: "concrete", label: "Concrete", kind: "Material" },
];

const edges: Edge[] = [
  { from: "turbine", to: "rotor", rel: "HAS_PART" },
  { from: "turbine", to: "nacelle", rel: "HAS_PART" },
  { from: "turbine", to: "tower", rel: "HAS_PART" },
  { from: "rotor", to: "blade", rel: "HAS_PART" },
  { from: "rotor", to: "hub", rel: "HAS_PART" },
  { from: "blade", to: "pitch", rel: "MOUNTED_ON" },
  { from: "pitch", to: "hub", rel: "MOUNTED_ON" },
  { from: "nacelle", to: "gearbox", rel: "HOUSES" },
  { from: "nacelle", to: "generator", rel: "HOUSES" },
  { from: "nacelle", to: "mainbearing", rel: "HOUSES" },
  { from: "hub", to: "shaft", rel: "DRIVES" },
  { from: "shaft", to: "gearbox", rel: "DRIVES" },
  { from: "gearbox", to: "generator", rel: "DRIVES" },
  { from: "mainbearing", to: "shaft", rel: "SUPPORTS" },
  { from: "nacelle", to: "yaw", rel: "MOUNTED_ON" },
  { from: "yaw", to: "tower", rel: "MOUNTED_ON" },
  { from: "tower", to: "foundation", rel: "MOUNTED_ON" },
  { from: "blade", to: "gfrp", rel: "MADE_OF" },
  { from: "tower", to: "steel", rel: "MADE_OF" },
  { from: "shaft", to: "42crmo4", rel: "MADE_OF" },
  { from: "foundation", to: "concrete", rel: "MADE_OF" },
];

const queries = [
  { label: "Neighbours of Gearbox", focus: "gearbox", cypher: "MATCH (p:Part {name:'Gearbox'})-[r]-(n) RETURN p, r, n" },
  { label: "What is the shaft made of?", focus: "shaft", cypher: "MATCH (p:Part {name:'MainShaft'})-[r]-(n) RETURN p, r, n" },
  { label: "Everything on the tower", focus: "tower", cypher: "MATCH (t:Part {name:'Tower'})-[r]-(n) RETURN t, r, n" },
  { label: "Blade context", focus: "blade", cypher: "MATCH (b:Part {name:'Blade'})-[r]-(n) RETURN b, r, n" },
];

const WIDE = { w: 820, h: 520 };
const TALL = { w: 400, h: 620 };
type Sim = { x: number; y: number; vx: number; vy: number; fixed: boolean };

export default function KnowledgeGraph() {
  const [focus, setFocus] = useState("gearbox");
  const [cypher, setCypher] = useState(queries[0].cypher);
  const sim = useRef<Sim[]>(
    nodes.map((_, i) => {
      const a = (i / nodes.length) * Math.PI * 2;
      return { x: WIDE.w / 2 + Math.cos(a) * 180, y: WIDE.h / 2 + Math.sin(a) * 150, vx: 0, vy: 0, fixed: false };
    }),
  );
  const [pos, setPos] = useState(() =>
    nodes.map((_, i) => {
      const a = (i / nodes.length) * Math.PI * 2;
      return { x: WIDE.w / 2 + Math.cos(a) * 180, y: WIDE.h / 2 + Math.sin(a) * 150 };
    }),
  );
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<number | null>(null);
  const energy = useRef(1);
  const stage = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState(WIDE);
  const boxRef = useRef(WIDE);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const next = entry.contentRect.width < 640 ? TALL : WIDE;
      if (next !== boxRef.current) {
        boxRef.current = next;
        energy.current = 1;
        setBox(next);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const idx = Object.fromEntries(nodes.map((n, i) => [n.id, i]));
    const step = () => {
      const s = sim.current;
      for (let i = 0; i < s.length; i++) {
        for (let j = i + 1; j < s.length; j++) {
          const dx = s[j].x - s[i].x;
          const dy = s[j].y - s[i].y;
          const d2 = Math.max(dx * dx + dy * dy, 80);
          const f = 9000 / d2;
          const d = Math.sqrt(d2);
          s[i].vx -= (dx / d) * f;
          s[i].vy -= (dy / d) * f;
          s[j].vx += (dx / d) * f;
          s[j].vy += (dy / d) * f;
        }
      }
      for (const e of edges) {
        const a = s[idx[e.from]];
        const b = s[idx[e.to]];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        const f = (d - 120) * 0.02;
        a.vx += (dx / d) * f;
        a.vy += (dy / d) * f;
        b.vx -= (dx / d) * f;
        b.vy -= (dy / d) * f;
      }
      let ke = 0;
      const { w: W, h: H } = boxRef.current;
      for (const p of s) {
        p.vx += (W / 2 - p.x) * 0.006;
        p.vy += (H / 2 - p.y) * 0.01;
        if (p.fixed) {
          p.vx = p.vy = 0;
          continue;
        }
        p.vx *= 0.82;
        p.vy *= 0.82;
        p.x = Math.min(W - 60, Math.max(60, p.x + p.vx));
        p.y = Math.min(H - 24, Math.max(24, p.y + p.vy));
        ke += p.vx * p.vx + p.vy * p.vy;
      }
      energy.current = ke;
    };

    if (reduce) {
      for (let i = 0; i < 400; i++) step();
      const t = window.setTimeout(() => setPos(sim.current.map((p) => ({ x: p.x, y: p.y }))), 0);
      return () => window.clearTimeout(t);
    }
    let raf = 0;
    const loop = () => {
      step();
      if (energy.current > 0.02 || drag.current !== null) setPos(sim.current.map((p) => ({ x: p.x, y: p.y })));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const toLocal = (ev: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect();
    return { x: ((ev.clientX - r.left) / r.width) * box.w, y: ((ev.clientY - r.top) / r.height) * box.h };
  };

  const pick = (id: string) => {
    setFocus(id);
    const n = nodes.find((x) => x.id === id)!;
    setCypher(`MATCH (a:${n.kind} {name:'${n.label}'})-[r]-(b) RETURN a, r, b`);
  };

  const linked = edges.filter((e) => e.from === focus || e.to === focus);
  const near = new Set(linked.flatMap((e) => [e.from, e.to]));
  const at = (id: string) => pos[nodes.findIndex((n) => n.id === id)];
  const release = () => {
    if (drag.current !== null) sim.current[drag.current].fixed = false;
    drag.current = null;
  };

  return (
    <div className="kg">
      <div className="kg-query">
        <span className="kg-q-prompt">neo4j$</span>
        <code>{cypher}</code>
      </div>
      <div className="kg-presets" role="group" aria-label="Example queries">
        {queries.map((q) => (
          <button
            key={q.label}
            type="button"
            aria-pressed={cypher === q.cypher}
            onClick={() => {
              setFocus(q.focus);
              setCypher(q.cypher);
            }}
          >
            {q.label}
          </button>
        ))}
      </div>
      <div className="kg-stage" ref={stage}>
        <svg
          ref={svg}
          viewBox={`0 0 ${box.w} ${box.h}`}
          className="kg-svg"
          onPointerMove={(ev) => {
            if (drag.current === null) return;
            const p = toLocal(ev);
            sim.current[drag.current].x = p.x;
            sim.current[drag.current].y = p.y;
          }}
          onPointerUp={release}
          onPointerLeave={release}
        >
          <defs>
            <marker id="arr" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="#39ff14" />
            </marker>
          </defs>
          {edges.map((e) => {
            const a = at(e.from);
            const b = at(e.to);
            const on = e.from === focus || e.to === focus;
            return (
              <g key={e.from + e.to} className="kg-edge" data-on={on ? "" : undefined}>
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} markerEnd={on ? "url(#arr)" : undefined} />
                {on && (
                  <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 5}>
                    {e.rel}
                  </text>
                )}
              </g>
            );
          })}
          {nodes.map((n, i) => {
            const p = pos[i];
            const state = n.id === focus ? "focus" : near.has(n.id) ? "near" : focus ? "far" : undefined;
            return (
              <g
                key={n.id}
                className="kg-node"
                data-kind={n.kind}
                data-state={state}
                transform={`translate(${p.x} ${p.y})`}
                tabIndex={0}
                role="button"
                aria-label={`${n.kind} ${n.label}`}
                aria-pressed={n.id === focus}
                onPointerDown={(ev) => {
                  (ev.target as Element).setPointerCapture?.(ev.pointerId);
                  drag.current = i;
                  sim.current[i].fixed = true;
                  pick(n.id);
                }}
                onKeyDown={(ev) => {
                  if (ev.key === "Enter" || ev.key === " ") {
                    ev.preventDefault();
                    pick(n.id);
                  }
                }}
              >
                <circle r={n.kind === "Asset" ? 13 : n.kind === "Material" ? 7 : 9} />
                <text y={-16}>{n.label}</text>
              </g>
            );
          })}
        </svg>
        <div className="kg-legend" aria-hidden>
          <span data-kind="Asset">:Asset</span>
          <span data-kind="Part">:Part</span>
          <span data-kind="Material">:Material</span>
          <span className="kg-hint">drag nodes · click to query</span>
        </div>
      </div>
      <div className="kg-result" aria-live="polite">
        <p className="t-dim">
          ╒ {linked.length} records · {nodes.find((n) => n.id === focus)?.label}
        </p>
        <ul>
          {linked.map((e) => (
            <li key={e.from + e.to}>
              <span>({nodes.find((n) => n.id === e.from)?.label})</span>
              <em>-[:{e.rel}]-&gt;</em>
              <span>({nodes.find((n) => n.id === e.to)?.label})</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
