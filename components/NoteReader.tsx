"use client";

import { useMemo, useState } from "react";
import { rng } from "@/lib/rng";

// A made-up lessons-learned note, used to show how extractive question answering works.
const passage =
  "During commissioning at a coastal site, gearbox oil samples were taken after the filter instead of before it, which hid an early build-up of wear particles. The fault was found only when vibration alarms started three months later. The team now samples upstream of the filter at every 500-hour service, and the change was adopted across projects the following quarter.";
const words = passage.split(" ");
const questions = [
  { q: "What went wrong?", a: "gearbox oil samples were taken after the filter instead of before it," },
  { q: "How was the fault found?", a: "when vibration alarms started three months later." },
  { q: "How often are samples taken now?", a: "at every 500-hour service," },
  { q: "Where are samples taken now?", a: "upstream of the filter" },
];
const SUMMARY = "Sample gearbox oil before the filter at every 500-hour service, or wear goes unseen.";

function span(answer: string) {
  const a = answer.split(" ");
  const start = words.findIndex((_, i) => a.every((w, k) => words[i + k] === w));
  return [start, start + a.length - 1] as const;
}

function softmax(xs: number[]) {
  const ex = xs.map((x) => Math.exp(x));
  const sum = ex.reduce((a, b) => a + b, 0);
  return ex.map((x) => x / sum);
}

export default function NoteReader() {
  const [pick, setPick] = useState(0);
  const summary = pick === questions.length;

  const model = useMemo(() => {
    if (pick >= questions.length) return null;
    const [s, e] = span(questions[pick].a);
    const r = rng(pick * 977 + 13);
    const scores = (at: number) => softmax(words.map((_, i) => -2 + r() * 2.6 + (i === at ? 5.2 : Math.abs(i - at) === 1 ? 1.9 : 0)));
    const start = scores(s), end = scores(e);
    const top = Math.max(...start, ...end);
    return { s, e, size: words.map((_, i) => Math.pow(Math.max(start[i], end[i]) / top, 0.22)) };
  }, [pick]);

  const answer = model ? words.slice(model.s, model.e + 1).join(" ").replace(/[,.]$/, "") : SUMMARY.replace(/\.$/, "");

  return (
    <div className="note">
      <div className="note-asks" role="group" aria-label="Questions about the note">
        {questions.map((x, i) => (
          <button key={x.q} type="button" className="pill" aria-pressed={pick === i} onClick={() => setPick(i)}>{x.q}</button>
        ))}
        <button type="button" className="pill" aria-pressed={summary} onClick={() => setPick(questions.length)}>Summarise the note</button>
      </div>
      <div>
        <p className="note-answer" aria-live="polite">{answer[0].toUpperCase() + answer.slice(1)}.</p>
        <p className="note-text">
          {words.map((w, i) => {
            const on = model && i >= model.s && i <= model.e;
            return (
              <span key={i} data-on={on ? "" : undefined} data-edge={model && (i === model.s || i === model.e) ? "" : undefined} style={{ "--p": model ? model.size[i].toFixed(2) : 0 } as React.CSSProperties}>
                {w}{" "}
              </span>
            );
          })}
        </p>
      </div>
    </div>
  );
}
