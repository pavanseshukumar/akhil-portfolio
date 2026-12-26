"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Cross } from "./Icons";

type Field = {
  id: string;
  label: string;
  sample: string;
  unit?: string;
  is?: string;
  min?: number;
  max?: number;
};

// A sample S355J2+N plate certificate. Limits follow EN 10025-2 for 12 mm plate.
const fields: Field[] = [
  { id: "type", label: "Certificate type", sample: "3.1", is: "3.1" },
  { id: "grade", label: "Steel grade", sample: "S355J2+N", is: "S355J2+N" },
  { id: "heat", label: "Heat number", sample: "48127-B", is: "48127-B" },
  { id: "c", label: "Carbon", sample: "0.17", unit: "%", max: 0.2 },
  { id: "mn", label: "Manganese", sample: "1.42", unit: "%", max: 1.6 },
  { id: "s", label: "Sulphur", sample: "0.031", unit: "%", max: 0.025 },
  { id: "reh", label: "Yield strength", sample: "382", unit: "MPa", min: 355 },
  { id: "rm", label: "Tensile strength", sample: "538", unit: "MPa", min: 470, max: 630 },
  { id: "kv", label: "Impact energy", sample: "41", unit: "J", min: 27 },
];
const SAMPLE = Object.fromEntries(fields.map((f) => [f.id, f.sample]));
const STEP_MS = 340;

const rule = (f: Field) =>
  f.is ? `should be ${f.is}` : f.min !== undefined && f.max !== undefined ? `${f.min} to ${f.max}` : f.max !== undefined ? `at most ${f.max}` : `at least ${f.min}`;

function passes(f: Field, raw: string) {
  const v = raw.trim();
  if (f.is) return v.toUpperCase() === f.is.toUpperCase();
  const n = Number(v.replace(",", "."));
  return v !== "" && !Number.isNaN(n) && n >= (f.min ?? -Infinity) && n <= (f.max ?? Infinity);
}

export default function CertificateReader() {
  const root = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(-1);
  const [run, setRun] = useState(0);
  const [values, setValues] = useState<Record<string, string>>(SAMPLE);
  const done = step >= fields.length;
  const edited = fields.some((f) => values[f.id] !== f.sample);
  const fails = fields.filter((f) => !passes(f, values[f.id]));

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let timer: number | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          setStep(fields.length);
          return;
        }
        let s = 0;
        setStep(0);
        timer = window.setInterval(() => {
          setStep(++s);
          if (s >= fields.length) window.clearInterval(timer);
        }, STEP_MS);
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [run]);

  const again = (reset: boolean) => {
    if (reset) setValues(SAMPLE);
    setStep(-1);
    setRun((r) => r + 1);
  };

  const status = (i: number) => (i > step ? "waiting" : i === step ? "reading" : passes(fields[i], values[fields[i].id]) ? "pass" : "fail");
  const slot = (id: string) => {
    const i = fields.findIndex((f) => f.id === id);
    return (
      <input
        className="cert-value"
        data-status={status(i)}
        value={values[id]}
        size={Math.max(4, values[id].length)}
        maxLength={12}
        aria-label={`${fields[i].label}, ${rule(fields[i])}`}
        spellCheck={false}
        autoComplete="off"
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          const v = e.target.value;
          setValues((all) => ({ ...all, [id]: v }));
          if (!done) setRun((r) => r + 1);
          setStep(fields.length);
        }}
      />
    );
  };

  return (
    <div className="reader" ref={root}>
      <div className="cert" role="group" aria-label="Sample inspection certificate">
        <div className="cert-head">
          <strong>Inspection certificate</strong>
          <span>EN 10204 type {slot("type")}</span>
        </div>
        <dl className="cert-meta">
          <div><dt>Product</dt><dd>Plate 12 × 2000 × 6000</dd></div>
          <div><dt>Order</dt><dd>PO 7730/14</dd></div>
          <div><dt>Grade</dt><dd>{slot("grade")}</dd></div>
          <div><dt>Heat</dt><dd>{slot("heat")}</dd></div>
        </dl>
        <table>
          <caption>Chemical composition, %</caption>
          <thead><tr><th>C</th><th>Mn</th><th>S</th><th>Si</th><th>P</th></tr></thead>
          <tbody><tr><td>{slot("c")}</td><td>{slot("mn")}</td><td>{slot("s")}</td><td>0.31</td><td>0.014</td></tr></tbody>
        </table>
        <table>
          <caption>Mechanical properties</caption>
          <thead><tr><th>Yield, MPa</th><th>Tensile, MPa</th><th>Impact, J</th></tr></thead>
          <tbody><tr><td>{slot("reh")}</td><td>{slot("rm")}</td><td>{slot("kv")}</td></tr></tbody>
        </table>
      </div>

      <div className="checks">
        <ul>
          {fields.map((f, i) => {
            const s = status(i);
            return (
              <li key={f.id} data-status={s}>
                <span className="mark">{s === "pass" ? <Check /> : s === "fail" ? <Cross /> : null}</span>
                <span className="checks-label">{f.label}</span>
                <span className="checks-value">{s === "waiting" ? "" : s === "reading" ? "reading" : values[f.id] ? `${values[f.id]}${f.unit ? ` ${f.unit}` : ""}` : "empty"}</span>
                <span className="checks-rule">{rule(f)}</span>
              </li>
            );
          })}
        </ul>
        <p className="verdict" aria-live="polite" data-ready={done ? "" : undefined}>
          {!done
            ? "Reading the certificate."
            : fails.length === 0
              ? "All nine checks pass. The plate can be released."
              : `${fields.length - fails.length} of ${fields.length} checks pass. ${fails.map((f) => f.label).join(", ").replace(/, ([^,]*)$/, " and $1")} ${fails.length > 1 ? "need" : "needs"} an engineer’s review.`}
        </p>
        <div className="row">
          <button type="button" className="pill" disabled={!done} onClick={() => again(false)}>Read it again</button>
          {edited && <button type="button" className="pill" onClick={() => again(true)}>Restore the sample</button>}
        </div>
      </div>
    </div>
  );
}
