"use client";

import { useEffect, useRef, useState } from "react";
import { Arrow } from "@/components/Icons";
import { choose, chosen, onChoose } from "@/lib/paper/store";
import { asks, follow, GROW, layout, links, partById, parts, SHRINK } from "@/lib/turbine";

const lower = (s: string) => (/\d/.test(s) ? s : s.toLowerCase());
const fact = (i: number) => {
  const { from, to, verb } = links[i], the = verb.endsWith("made of") ? "" : "the ";
  return `The ${lower(partById[from].label)} ${verb} ${the}${lower(partById[to].label)}.`;
};

function useChoice() {
  const [now, setNow] = useState({ ask: chosen.ask, part: chosen.part });
  useEffect(() => onChoose(() => setNow((was) => (was.ask === chosen.ask && was.part === chosen.part ? was : { ask: chosen.ask, part: chosen.part }))), []);
  return now;
}

export function TurbineAsks() {
  const { ask, part } = useChoice();
  // On a phone the questions are one sliding row; keep the chosen one in sight.
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = row.current!, on = el.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (on && el.scrollWidth > el.clientWidth) el.scrollTo({ left: on.offsetLeft - 20, behavior: "smooth" });
  }, [ask, part]);
  const go = (i: number) => choose({ ask: i, part: "", asked: true });
  return (
    <>
      {/* On a phone: one question at a time, above the sheets that answer it */}
      <div className="ask-bar">
        <div className="deck-bar" role="group" aria-label="Browse questions">
          <p>{part ? "One part and its links" : `Question ${ask + 1} of ${asks.length}`}</p>
          <button type="button" aria-label={part ? "Back to the question" : "Previous question"} disabled={!part && ask === 0} onClick={() => go(part ? ask : ask - 1)}><Arrow back /></button>
          <button type="button" aria-label="Next question" disabled={ask === asks.length - 1} onClick={() => go(ask + 1)}><Arrow /></button>
        </div>
        <p className="ask-now" aria-live="polite">{part ? partById[part].label : asks[ask].question}</p>
      </div>
      <div ref={row} className="note-asks turbine-asks" role="group" aria-label="Questions about the windmill">
        {asks.map((a, i) => (
          <button key={a.question} className="pill" type="button" aria-pressed={!part && i === ask} onClick={() => go(i)}>{a.question}</button>
        ))}
      </div>
      <div className="answer" aria-live="polite">
        {part ? <ul>{follow(ask, part).steps.map((i) => <li key={i}>{fact(i)}</li>)}</ul> : <p>{asks[ask].answer}</p>}
      </div>
    </>
  );
}

// The names, lines and verbs. The sheets themselves are drawn by the 3D scene at the same spots.
export function TurbineGraph() {
  const { ask, part } = useChoice();
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current!, read = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    const watch = new ResizeObserver(read);
    read();
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const { steps, on, found } = follow(ask, part);
  const { focus, wide, at } = layout(ask, part, size.w || 1, size.h || 1);
  const half = (id: string) => (wide * (on.has(id) ? GROW : SHRINK)) / 2;

  // Lines stop short of the sheet and of the name under it.
  const reach = (id: string, dx: number, dy: number) => {
    const ax = Math.max(Math.abs(dx), 1e-6), ay = Math.max(Math.abs(dy), 1e-6), h = half(id) * 1.414;
    const sheet = Math.min((half(id) + 7) / ax, (h + 7) / ay);
    if (dy <= 0) return sheet;
    const name = Math.min((partById[id].label.length * 4.4 + 13) / ax, (h + 34) / ay);
    return name * ay > h + 4 ? Math.max(sheet, name) : sheet;
  };
  const lines = links.map((l) => {
    const a = at[l.from] ?? [0, 0], b = at[l.to] ?? [0, 0];
    const x1 = (a[0] / 100) * size.w, y1 = (a[1] / 100) * size.h, x2 = (b[0] / 100) * size.w, y2 = (b[1] / 100) * size.h;
    const len = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    const s = reach(l.from, ux, uy), e = len - reach(l.to, -ux, -uy);
    return { x1: x1 + ux * s, y1: y1 + uy * s, x2: x1 + ux * e, y2: y1 + uy * e, ux, uy, len: e - s };
  });

  return (
    <div ref={ref} className="graph" data-focus={focus ? "" : undefined}>
      {size.w > 0 && (
        <>
          <svg width={size.w} height={size.h} aria-hidden>
            {lines.map((p, i) => !focus && !steps.includes(i) && <line key={i} x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} />)}
            {steps.map((i, k) => {
              const p = lines[i], bx = p.x2 - p.ux * 11, by = p.y2 - p.uy * 11;
              return (
                <g key={`${ask}${part}${i}`} style={{ "--step": part ? 0 : k } as React.CSSProperties}>
                  <path className="graph-line" pathLength={1} d={`M${p.x1} ${p.y1}L${bx} ${by}`} />
                  <path className="graph-tip" d={`M${p.x2} ${p.y2}L${bx - p.uy * 7} ${by + p.ux * 7}L${bx + p.uy * 7} ${by - p.ux * 7}z`} />
                </g>
              );
            })}
          </svg>
          {steps.map((i, k) => lines[i].len > 14 && (
            <span
              key={`${ask}${part}${i}`}
              className="graph-verb"
              aria-hidden
              style={{ left: (lines[i].x1 + lines[i].x2) / 2, top: (lines[i].y1 + lines[i].y2) / 2, "--step": part ? 0 : k } as React.CSSProperties}
            >
              {links[i].verb.replace(/^(is|are) /, "")}
            </span>
          ))}
        </>
      )}
      {size.w > 0 && parts.filter((p) => at[p.id]).map((p) => (
        <button
          key={p.id}
          type="button"
          className="graph-part"
          aria-label={`${p.label}: show its links`}
          aria-pressed={part === p.id}
          data-on={on.has(p.id) ? "" : undefined}
          data-found={found.has(p.id) ? "" : undefined}
          style={{ left: `${at[p.id][0]}%`, top: `${at[p.id][1]}%`, width: half(p.id) * 2 + 16, height: half(p.id) * 2.828 + (focus ? 40 : 62), marginTop: -half(p.id) * 1.414 - 6 }}
          onClick={() => choose({ part: p.id, asked: true })}
        >
          <span key={focus ? `${ask}${part}` : ""}>{p.label}</span>
        </button>
      ))}
    </div>
  );
}
