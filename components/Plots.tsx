import { rng } from "@/lib/highlight";

// Small procedural sketches, one per project type. Illustrations, not results.
const W = 240;
const H = 120;

function ROC() {
  const pts = Array.from({ length: 41 }, (_, i) => {
    const x = i / 40;
    return [x, Math.pow(x, 0.18)];
  });
  return (
    <>
      <line x1="0" y1={H} x2={W} y2="0" className="pl-dim" strokeDasharray="3 4" />
      <path d={pts.map(([x, y], i) => `${i ? "L" : "M"}${x * W},${H - y * H}`).join("")} className="pl-line" />
      <path d={pts.map(([x, y], i) => `${i ? "L" : "M"}${x * W},${H - y * H}`).join("") + `L${W},${H}L0,${H}Z`} className="pl-fill" />
    </>
  );
}

function Scatter({ seed }: { seed: number }) {
  const r = rng(seed);
  const pts = Array.from({ length: 60 }, () => {
    const x = r();
    return [x, Math.min(1, Math.max(0, 0.12 + x * 0.75 + (r() - 0.5) * 0.28))];
  });
  return (
    <>
      {pts.map(([x, y], i) => (
        <circle key={i} cx={8 + x * (W - 16)} cy={H - 8 - y * (H - 16)} r="2.2" className="pl-dot" />
      ))}
      <line x1="8" y1={H - 8 - 0.12 * (H - 16)} x2={W - 8} y2={H - 8 - 0.87 * (H - 16)} className="pl-line" />
    </>
  );
}

function Series({ seed }: { seed: number }) {
  const r = rng(seed);
  const n = 60;
  const ys = Array.from({ length: n }, (_, i) => 0.45 + 0.25 * Math.sin(i / 4.5) + 0.12 * Math.sin(i / 1.3) + (r() - 0.5) * 0.12);
  return (
    <>
      {ys.map((y, i) => (
        <rect key={i} x={(i / n) * W} y={H - y * H} width={W / n - 1} height={y * H} className="pl-bar" />
      ))}
      <path d={ys.map((y, i) => `${i ? "L" : "M"}${(i / n) * W + 1.5},${H - (0.45 + 0.25 * Math.sin(i / 4.5)) * H}`).join("")} className="pl-line" />
    </>
  );
}

function Matrix({ seed, n = 10 }: { seed: number; n?: number }) {
  const r = rng(seed);
  const cw = W / n;
  const ch = H / (n * 0.5);
  return (
    <>
      {Array.from({ length: n * (n / 2) }, (_, k) => {
        const i = k % n;
        const j = Math.floor(k / n);
        const v = Math.pow(r(), 2.2);
        return <rect key={k} x={i * cw + 1} y={j * ch + 1} width={cw - 2} height={ch - 2} className="pl-cell" style={{ opacity: 0.08 + v * 0.92 }} />;
      })}
    </>
  );
}

function Rules({ seed }: { seed: number }) {
  const r = rng(seed);
  const items = Array.from({ length: 9 }, (_, i) => ({ x: 20 + (i % 3) * 100, y: 18 + Math.floor(i / 3) * 42 }));
  const links = Array.from({ length: 11 }, () => [Math.floor(r() * 9), Math.floor(r() * 9), r()] as const).filter(([a, b]) => a !== b);
  return (
    <>
      {links.map(([a, b, w], k) => (
        <line key={k} x1={items[a].x} y1={items[a].y} x2={items[b].x} y2={items[b].y} className="pl-line" style={{ opacity: 0.25 + w * 0.75, strokeWidth: 0.5 + w * 2 }} />
      ))}
      {items.map((p, k) => (
        <circle key={k} cx={p.x} cy={p.y} r="5" className="pl-node" />
      ))}
    </>
  );
}

function Geo({ seed }: { seed: number }) {
  const r = rng(seed);
  const clusters = [
    [0.22, 0.35],
    [0.5, 0.55],
    [0.72, 0.3],
    [0.62, 0.78],
  ];
  return (
    <>
      {Array.from({ length: 90 }, (_, i) => {
        const [cx, cy] = clusters[i % clusters.length];
        const a = r() * Math.PI * 2;
        const d = Math.pow(r(), 1.5) * 0.16;
        return <circle key={i} cx={(cx + Math.cos(a) * d) * W} cy={(cy + Math.sin(a) * d * 1.6) * H} r={1 + r() * 2.2} className="pl-dot" style={{ opacity: 0.35 + r() * 0.65 }} />;
      })}
    </>
  );
}

function Kalman({ seed }: { seed: number }) {
  const r = rng(seed);
  const n = 70;
  const truth = Array.from({ length: n }, (_, i) => 0.5 + 0.3 * Math.sin(i / 10));
  const noisy = truth.map((t) => t + (r() - 0.5) * 0.3);
  let x = noisy[0];
  let p = 1;
  const est = noisy.map((z) => {
    p += 0.002;
    const k = p / (p + 0.02);
    x += k * (z - x);
    p *= 1 - k;
    return x;
  });
  const path = (ys: number[]) => ys.map((y, i) => `${i ? "L" : "M"}${(i / (n - 1)) * W},${H - y * H}`).join("");
  return (
    <>
      {noisy.map((y, i) => (
        <circle key={i} cx={(i / (n - 1)) * W} cy={H - y * H} r="1.6" className="pl-dot pl-dim-dot" />
      ))}
      <path d={path(est)} className="pl-line" />
    </>
  );
}

export function Plot({ kind, seed }: { kind: string; seed: number }) {
  const body = (() => {
    switch (kind) {
      case "roc": return <ROC />;
      case "scatter": return <Scatter seed={seed} />;
      case "series": return <Series seed={seed} />;
      case "rules": return <Rules seed={seed} />;
      case "matrix": return <Matrix seed={seed} />;
      case "geo": return <Geo seed={seed} />;
      case "kalman": return <Kalman seed={seed} />;
      default: return null;
    }
  })();
  return (
    <svg className="plot" viewBox={`0 0 ${W} ${H}`} aria-hidden preserveAspectRatio="none">
      {[0.25, 0.5, 0.75].map((g) => (
        <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} className="pl-grid" />
      ))}
      {body}
    </svg>
  );
}
