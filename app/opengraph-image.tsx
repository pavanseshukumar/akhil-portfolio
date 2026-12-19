import { ImageResponse } from "next/og";

export const alt = "Akhil Ram, machine learning engineer. OCR, knowledge graphs, search and question answering.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const NEON = "#39ff14";
const BG = "#0e0d0c";
const TEXT = "#ebe5d9";
const DIM = "#8a8276";
const LINE = "#2a2723";

// A small feed-forward network for the right side of the card.
const layers = [4, 6, 6, 3];
const nodes = layers.flatMap((count, li) =>
  Array.from({ length: count }, (_, i) => ({
    x: 40 + li * 110,
    y: 30 + ((i + 0.5) / count) * 300,
    li,
    on: (li * 7 + i * 3) % 4 === 0,
  })),
);
const edges = nodes.flatMap((a, i) =>
  nodes.map((b, j) => ({ a: i, b: j })).filter(({ b }) => nodes[b].li === a.li + 1 && (i + b) % 3 !== 0),
);

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: BG,
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(235,229,217,0.08) 1px, transparent 0)`,
          backgroundSize: "24px 24px",
          color: TEXT,
          fontFamily: "monospace",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "36px 56px 20px",
            borderBottom: `2px dashed ${LINE}`,
            fontSize: 26,
          }}
        >
          <div style={{ display: "flex" }}>
            <span style={{ color: DIM }}>~/</span>
            <span style={{ fontWeight: 700 }}>akhil-ram</span>
          </div>
          <div style={{ display: "flex", color: DIM }}>./work ./experience ./projects ./contact</div>
        </div>

        <div style={{ display: "flex", flex: 1, padding: "0 56px", alignItems: "center" }}>
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ display: "flex", fontSize: 26, color: DIM, marginBottom: 12 }}>
              <span style={{ color: NEON, marginRight: 12 }}>$</span> whoami
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", fontSize: 136, fontWeight: 700, letterSpacing: -6, lineHeight: 1 }}>
              Akhil Ram
              <div style={{ width: 62, height: 14, background: NEON, marginLeft: 10, marginBottom: 14 }} />
            </div>
            <div style={{ display: "flex", fontSize: 32, color: "#bdb4a6", marginTop: 26, maxWidth: 660, lineHeight: 1.35 }}>
              Machine learning engineer. Models that read engineering documents: OCR, knowledge graphs, search, Q&A.
            </div>
            <div style={{ display: "flex", marginTop: 34, gap: 16, fontSize: 26 }}>
              <div
                style={{
                  display: "flex",
                  padding: "12px 22px",
                  background: NEON,
                  color: BG,
                  borderRadius: 10,
                  fontWeight: 700,
                }}
              >
                $ contact --now
              </div>
              <div style={{ display: "flex", padding: "12px 22px", border: `2px solid #3b3631`, borderRadius: 10, color: DIM }}>
                Chennai, India
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              width: 420,
              height: 360,
              border: `2px solid #3b3631`,
              borderRadius: 18,
              background: "#141210",
              position: "relative",
            }}
          >
            <svg width="420" height="360" viewBox="0 0 420 360">
              {edges.map(({ a, b }, k) => (
                <line
                  key={k}
                  x1={nodes[a].x + 30}
                  y1={nodes[a].y}
                  x2={nodes[b].x + 30}
                  y2={nodes[b].y}
                  stroke={nodes[a].on || nodes[b].on ? NEON : "#3b3631"}
                  strokeOpacity={nodes[a].on || nodes[b].on ? 0.55 : 1}
                  strokeWidth="1.5"
                />
              ))}
              {nodes.map((n, k) => (
                <circle key={k} cx={n.x + 30} cy={n.y} r={n.on ? 9 : 7} fill={n.on ? NEON : "#201d1a"} stroke="#6b645b" strokeWidth="1.5" />
              ))}
            </svg>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "10px 24px",
            background: NEON,
            color: BG,
            fontSize: 22,
            fontWeight: 700,
          }}
        >
          <span>⎇ main · ● ready · README.md</span>
          <span>python 3 · UTF-8 · ctrl+K commands</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
