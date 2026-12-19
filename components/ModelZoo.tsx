"use client";

import { useState } from "react";
import type { Project } from "@/app/data";
import { Plot } from "./Plots";

const kinds = ["all", "Prediction", "Recommendation", "Analysis", "Sensors"] as const;

export default function ModelZoo({ projects }: { projects: Project[] }) {
  const [kind, setKind] = useState<(typeof kinds)[number]>("all");
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const toggle = (t: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(t)) next.delete(t);
      else next.add(t);
      return next;
    });
  const shown = projects.filter((p) => kind === "all" || p.kind === kind);

  return (
    <div className="zoo">
      <div className="zoo-filter" role="group" aria-label="Filter projects">
        <span className="t-dim">$ ls projects/ --tag=</span>
        {kinds.map((k) => (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>
            {k.toLowerCase()}
            <sup>{k === "all" ? projects.length : projects.filter((p) => p.kind === k).length}</sup>
          </button>
        ))}
      </div>
      <ul className="zoo-grid">
        {shown.map((p, i) => (
          <li
            key={p.title}
            className="zoo-card"
            data-open={open.has(p.title) ? "" : undefined}
            style={{ "--i": i } as React.CSSProperties}
          >
            <div className="zoo-top">
              <span className="zoo-file">{p.file}</span>
              <span className="zoo-kind">{p.kind.toLowerCase()}</span>
            </div>
            <div className="zoo-plot">
              <Plot kind={p.plot} seed={i * 31 + p.title.length} />
              {p.metric && (
                <span className="zoo-metric">
                  {p.metric[0]} <b>{p.metric[1]}</b>
                </span>
              )}
            </div>
            <h3>{p.title}</h3>
            <p className="zoo-sum">{p.summary}</p>
            <button
              type="button"
              className="zoo-toggle"
              aria-expanded={open.has(p.title)}
              onClick={() => toggle(p.title)}
            >
              {open.has(p.title) ? "− less" : "+ details"}
            </button>
            <p className="zoo-detail">{p.detail}</p>
            <p className="zoo-tools">
              {p.tools.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
