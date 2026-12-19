"use client";

import { useEffect, useState } from "react";
import { rng } from "@/lib/highlight";

const EPOCHS = 100;
const r = rng(42);
const train = Array.from({ length: EPOCHS + 1 }, (_, e) => 0.06 + 2.2 * Math.exp(-e / 14) + (r() - 0.5) * 0.08 * Math.exp(-e / 40));
const val = train.map((v, e) => v + 0.05 + 0.02 * Math.sin(e / 3) + Math.max(0, (e - 70) * 0.0012));

const W = 260;
const H = 92;
const max = Math.max(...val);
const path = (data: number[], upto: number) =>
  data
    .slice(0, upto + 1)
    .map((v, i) => `${i ? "L" : "M"}${((i / EPOCHS) * W).toFixed(1)},${(H - (v / max) * (H - 6) - 3).toFixed(1)}`)
    .join("");

// Ambient "training run" readout in the opening. Purely decorative.
export default function LossCurve() {
  const [epoch, setEpoch] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = window.setTimeout(() => setEpoch(EPOCHS), 0);
      return () => window.clearTimeout(t);
    }
    const id = window.setInterval(() => {
      setEpoch((e) => (e >= EPOCHS ? 0 : e + 1));
    }, 90);
    return () => window.clearInterval(id);
  }, []);

  const acc = 1 - train[epoch] / 2.6;
  return (
    <figure className="loss" aria-hidden>
      <figcaption>
        <span>portfolio.fit()</span>
        <span className="loss-dot" />
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} className="loss-grid" />
        ))}
        <path d={path(val, epoch)} className="loss-val" />
        <path d={path(train, epoch)} className="loss-train" />
      </svg>
      <p>
        epoch <b>{String(epoch).padStart(3, "0")}</b>/{EPOCHS} · loss <b>{train[epoch].toFixed(4)}</b> · acc{" "}
        <b>{Math.min(0.999, acc).toFixed(3)}</b>
      </p>
    </figure>
  );
}
