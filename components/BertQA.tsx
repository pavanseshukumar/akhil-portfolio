"use client";

import { useEffect, useMemo, useState } from "react";
import { rng } from "@/lib/highlight";

// A made-up lessons-learned note, used to show how extractive question answering works.
const passage =
  "During commissioning at a coastal site, gearbox oil samples were taken after the filter instead of before it, which hid an early build-up of wear particles. The fault was found only when vibration alarms started three months later. The team now samples upstream of the filter at every 500-hour service, and the change was adopted across projects the following quarter.";

const tokens = passage.split(" ");

const questions = [
  { q: "What went wrong?", a: "gearbox oil samples were taken after the filter instead of before it," },
  { q: "How was the fault found?", a: "when vibration alarms started three months later." },
  { q: "How often are samples taken now?", a: "at every 500-hour service," },
  { q: "Where are samples taken now?", a: "upstream of the filter" },
];

const summary = "Sample gearbox oil before the filter at every 500-hour service, or wear goes unseen.";

function span(answer: string) {
  const words = answer.split(" ");
  for (let i = 0; i <= tokens.length - words.length; i++) {
    if (words.every((w, k) => tokens[i + k] === w)) return [i, i + words.length - 1] as const;
  }
  return [0, 0] as const;
}

function softmax(xs: number[]) {
  const m = Math.max(...xs);
  const ex = xs.map((x) => Math.exp(x - m));
  const s = ex.reduce((a, b) => a + b, 0);
  return ex.map((x) => x / s);
}

export default function BertQA() {
  const [pick, setPick] = useState(0);
  const [typed, setTyped] = useState(summary.length);
  const isSummary = pick === questions.length;

  const model = useMemo(() => {
    if (isSummary) return null;
    const [s, e] = span(questions[pick].a);
    const r = rng(pick * 977 + 13);
    const startLogits = tokens.map((_, i) => -2 + r() * 2.6 + (i === s ? 5.2 : 0) + (Math.abs(i - s) === 1 ? 1.9 : 0));
    const endLogits = tokens.map((_, i) => -2 + r() * 2.6 + (i === e ? 5 : 0) + (Math.abs(i - e) === 1 ? 1.7 : 0));
    const ps = softmax(startLogits);
    const pe = softmax(endLogits);
    const attn = tokens.map((_, i) => {
      const inSpan = i >= s && i <= e ? 0.55 : 0;
      const near = Math.max(0, 0.3 - Math.min(Math.abs(i - s), Math.abs(i - e)) * 0.05);
      return Math.min(1, inSpan + near + r() * 0.12);
    });
    return { s, e, ps, pe, attn };
  }, [pick, isSummary]);

  useEffect(() => {
    if (!isSummary) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let i = 0;
    const id = window.setInterval(() => {
      i += 2;
      setTyped(Math.min(i, summary.length));
      if (i >= summary.length) window.clearInterval(id);
    }, 22);
    return () => window.clearInterval(id);
  }, [isSummary]);

  const choose = (i: number) => {
    if (i === questions.length) setTyped(0);
    setPick(i);
  };

  const maxP = model ? Math.max(...model.ps, ...model.pe) : 1;
  const bar = (p: number) => Math.sqrt(p / maxP) * 30;
  const answer = model ? tokens.slice(model.s, model.e + 1).join(" ").replace(/[,.]$/, "") : "";
  const score = model ? model.ps[model.s] * model.pe[model.e] : 0;

  return (
    <div className="qa">
      <div className="qa-asks" role="group" aria-label="Questions">
        {questions.map((item, i) => (
          <button key={item.q} type="button" aria-pressed={pick === i} onClick={() => choose(i)}>
            {item.q}
          </button>
        ))}
        <button type="button" aria-pressed={isSummary} onClick={() => choose(questions.length)}>
          summarize()
        </button>
      </div>

      <div className="qa-grid">
        <div className="qa-ctx">
          <p className="qa-label t-dim">
            [CLS] {isSummary ? "summarize" : questions[pick].q} [SEP] context · attention from [CLS]
          </p>
          <p className="qa-tokens" data-summary={isSummary ? "" : undefined}>
            {tokens.map((t, i) => {
              const inSpan = model && i >= model.s && i <= model.e;
              return (
                <span
                  key={i}
                  className="qa-tok"
                  data-span={inSpan ? "" : undefined}
                  data-start={model && i === model.s ? "" : undefined}
                  data-end={model && i === model.e ? "" : undefined}
                  style={{ "--a": model ? model.attn[i].toFixed(3) : 0 } as React.CSSProperties}
                >
                  {t}
                </span>
              );
            })}
          </p>

          {model && (
            <svg className="qa-logits" viewBox={`0 0 ${tokens.length * 6} 64`} preserveAspectRatio="none" aria-hidden>
              <line x1="0" x2={tokens.length * 6} y1="32" y2="32" className="qa-axis" />
              {tokens.map((_, i) => (
                <g key={i}>
                  <rect
                    x={i * 6 + 1}
                    width="4"
                    y={32 - bar(model.ps[i])}
                    height={bar(model.ps[i])}
                    className={i === model.s ? "qa-bar-s on" : "qa-bar-s"}
                  />
                  <rect
                    x={i * 6 + 1}
                    width="4"
                    y={32}
                    height={bar(model.pe[i])}
                    className={i === model.e ? "qa-bar-e on" : "qa-bar-e"}
                  />
                </g>
              ))}
            </svg>
          )}
          {model && (
            <p className="qa-legend t-dim">
              <span className="qa-key-s" /> P(start) <span className="qa-key-e" /> P(end) · one bar per token, √-scaled
            </p>
          )}
        </div>

        <pre className="qa-out" aria-live="polite">
          {model ? (
            <>
              <span className="t-dim">{">>> "}</span>qa(question, context){"\n"}
              <span className="t-op">{"{"}</span>
              {"\n  "}
              <span className="t-key">&apos;answer&apos;</span>: <span className="t-str">&apos;{answer}&apos;</span>,{"\n  "}
              <span className="t-key">&apos;start&apos;</span>: <span className="t-num">{model.s}</span>,{" "}
              <span className="t-key">&apos;end&apos;</span>: <span className="t-num">{model.e}</span>,{"\n  "}
              <span className="t-key">&apos;score&apos;</span>: <span className="t-num">{score.toFixed(4)}</span>
              {"\n"}
              <span className="t-op">{"}"}</span>
            </>
          ) : (
            <>
              <span className="t-dim">{">>> "}</span>summarize(context, max_len=24){"\n"}
              <span className="t-str">&apos;{summary.slice(0, typed)}</span>
              {typed >= summary.length ? <span className="t-str">&apos;</span> : <span className="caret" />}
            </>
          )}
        </pre>
      </div>
    </div>
  );
}
