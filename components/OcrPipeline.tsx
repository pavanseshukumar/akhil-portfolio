"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

type Rule =
  | { op: "eq"; target: string; text: string }
  | { op: "le"; limit: number }
  | { op: "ge"; limit: number }
  | { op: "range"; min: number; max: number };

type Field = {
  id: string;
  key: string;
  sample: string;
  numeric: boolean;
  rule: Rule;
  conf: number;
  suffix?: string;
};

// A sample S355J2+N plate certificate. Limits follow EN 10025-2 for 12 mm plate.
const fields: Field[] = [
  { id: "type", key: "cert_type", sample: "3.1", numeric: false, rule: { op: "eq", target: "3.1", text: "== 3.1" }, conf: 0.99 },
  { id: "grade", key: "grade", sample: "S355J2+N", numeric: false, rule: { op: "eq", target: "S355J2+N", text: "== PO grade" }, conf: 0.97 },
  { id: "heat", key: "heat_no", sample: "48127-B", numeric: false, rule: { op: "eq", target: "48127-B", text: "in PO" }, conf: 0.94 },
  { id: "c", key: "C", sample: "0.17", numeric: true, rule: { op: "le", limit: 0.2 }, conf: 0.98 },
  { id: "mn", key: "Mn", sample: "1.42", numeric: true, rule: { op: "le", limit: 1.6 }, conf: 0.96 },
  { id: "s", key: "S", sample: "0.031", numeric: true, rule: { op: "le", limit: 0.025 }, conf: 0.93 },
  { id: "reh", key: "ReH_MPa", sample: "382", numeric: true, rule: { op: "ge", limit: 355 }, conf: 0.99 },
  { id: "rm", key: "Rm_MPa", sample: "538", numeric: true, rule: { op: "range", min: 470, max: 630 }, conf: 0.98 },
  { id: "kv", key: "KV_m20C_J", sample: "41", numeric: true, rule: { op: "ge", limit: 27 }, conf: 0.95, suffix: " J" },
];

const byId = Object.fromEntries(fields.map((f) => [f.id, f]));
const SAMPLE = Object.fromEntries(fields.map((f) => [f.id, f.sample]));
const STEP_MS = 640;

function ruleText(r: Rule) {
  if (r.op === "eq") return r.text;
  if (r.op === "le") return `<= ${r.limit}`;
  if (r.op === "ge") return `>= ${r.limit}`;
  return `${r.min}..${r.max}`;
}

function check(f: Field, raw: string): { ok: boolean; why?: string } {
  const v = raw.trim();
  if (!f.numeric) {
    const r = f.rule as Extract<Rule, { op: "eq" }>;
    return v.toUpperCase() === r.target.toUpperCase() ? { ok: true } : { ok: false, why: `expected ${r.target}` };
  }
  const n = Number(v.replace(",", "."));
  if (!v || Number.isNaN(n)) return { ok: false, why: "not a number" };
  const r = f.rule;
  if (r.op === "le") return n <= r.limit ? { ok: true } : { ok: false, why: `${n} > ${r.limit}` };
  if (r.op === "ge") return n >= r.limit ? { ok: true } : { ok: false, why: `${n} < ${r.limit}` };
  if (r.op === "range") return n >= r.min && n <= r.max ? { ok: true } : { ok: false, why: `${n} outside ${r.min}..${r.max}` };
  return { ok: true };
}

export default function OcrPipeline() {
  const root = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const band = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(-1);
  const [run, setRun] = useState(0);
  const [values, setValues] = useState<Record<string, string>>(SAMPLE);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [flash, setFlash] = useState<{ id: string; n: number } | null>(null);
  const done = step >= fields.length;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer: number | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        if (reduce) {
          setStep(fields.length);
          return;
        }
        if (timer === undefined) {
          setStep(0);
          timer = window.setInterval(() => {
            setStep((s) => {
              if (s + 1 >= fields.length) window.clearInterval(timer);
              return s + 1;
            });
          }, STEP_MS);
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (timer) window.clearInterval(timer);
    };
  }, [run]);

  useLayoutEffect(() => {
    const p = paper.current;
    const l = band.current;
    if (!p || !l) return;
    const current = fields[step];
    const target = current && p.querySelector<HTMLElement>(`[data-field="${current.id}"]`);
    if (!target) {
      l.style.opacity = "0";
      return;
    }
    const a = p.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    l.style.transform = `translateY(${b.top - a.top + b.height / 2}px)`;
    l.style.opacity = "1";
  }, [step]);

  const rerun = useCallback(() => {
    setEditing(null);
    setStep(-1);
    setRun((r) => r + 1);
  }, []);

  const reset = () => {
    setValues(SAMPLE);
    setFlash(null);
    rerun();
  };

  const startEdit = (id: string) => {
    setEditing(id);
    setDraft(values[id]);
  };

  const commit = () => {
    if (!editing) return;
    const v = draft.trim() || values[editing];
    setValues((vs) => ({ ...vs, [editing]: v }));
    setFlash((f) => ({ id: editing, n: (f?.n ?? 0) + 1 }));
    setEditing(null);
  };

  const results = Object.fromEntries(fields.map((f) => [f.id, check(f, values[f.id])]));
  const edited = fields.some((f) => values[f.id] !== f.sample);

  const state = (id: string) => {
    const i = fields.findIndex((f) => f.id === id);
    if (i < 0 || i > step) return undefined;
    if (i === step && !done) return "reading";
    return results[id].ok ? "pass" : "fail";
  };

  const F = (id: string) => {
    const f = byId[id];
    const s = state(id);
    if (editing === id) {
      return (
        <input
          className="ocr-input"
          value={draft}
          autoFocus
          size={Math.max(draft.length, 3)}
          aria-label={`Edit ${f.key}`}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            if (e.key === "Escape") setEditing(null);
          }}
        />
      );
    }
    const label = values[id] + (f.suffix ?? "");
    if (!done) {
      return (
        <span className="ocr-f" data-field={id} data-state={s} data-conf={f.conf.toFixed(2)}>
          {label}
        </span>
      );
    }
    return (
      <button
        type="button"
        className="ocr-f ocr-edit"
        data-field={id}
        data-state={s}
        data-conf={values[id] === f.sample ? f.conf.toFixed(2) : "edited"}
        aria-label={`${f.key} ${label}, ${results[id].ok ? "passes" : "fails"}. Edit value`}
        onClick={() => startEdit(id)}
      >
        {label}
      </button>
    );
  };

  const fails = fields.filter((f) => !results[f.id].ok);

  return (
    <div className="ocr" ref={root}>
      <div className="ocr-doc">
        <div className="ocr-tab">
          <span>mtr_sample.pdf · page 1/1 · sample</span>
          {done && <span className="ocr-hint">✎ click a boxed value to edit it</span>}
        </div>
        <div className="ocr-paper" ref={paper} aria-label="Sample material test certificate">
          <div className="ocr-scan" ref={band} aria-hidden />
          <div className="ocr-head">
            <strong>Inspection Certificate</strong>
            <span>EN 10204 · {F("type")}</span>
          </div>
          <dl className="ocr-meta">
            <div>
              <dt>Product</dt>
              <dd>Plate 12 × 2000 × 6000</dd>
            </div>
            <div>
              <dt>Grade</dt>
              <dd>{F("grade")}</dd>
            </div>
            <div>
              <dt>Heat</dt>
              <dd>{F("heat")}</dd>
            </div>
            <div>
              <dt>Order</dt>
              <dd>PO 7730/14</dd>
            </div>
          </dl>
          <p className="ocr-cap">Chemical composition, ladle analysis (%)</p>
          <table className="ocr-table">
            <thead>
              <tr><th>C</th><th>Si</th><th>Mn</th><th>P</th><th>S</th><th>CEV</th></tr>
            </thead>
            <tbody>
              <tr>
                <td>{F("c")}</td>
                <td>0.31</td>
                <td>{F("mn")}</td>
                <td>0.014</td>
                <td>{F("s")}</td>
                <td>0.42</td>
              </tr>
            </tbody>
          </table>
          <p className="ocr-cap">Mechanical properties</p>
          <table className="ocr-table">
            <thead>
              <tr><th>ReH MPa</th><th>Rm MPa</th><th>A %</th><th>KV −20 °C</th></tr>
            </thead>
            <tbody>
              <tr>
                <td>{F("reh")}</td>
                <td>{F("rm")}</td>
                <td>24</td>
                <td>{F("kv")}</td>
              </tr>
            </tbody>
          </table>
          <div className="ocr-sign">
            <span>Inspector</span>
            <svg viewBox="0 0 120 30" aria-hidden>
              <path d="M4 22c10-14 18-16 20-8s-6 12 2 6 14-16 18-10-4 12 4 8 10-10 16-8 2 8 10 6 16-6 22-8" />
            </svg>
          </div>
        </div>
      </div>

      <div className="term ocr-term">
        <div className="term-bar">
          <i /><i /><i />
          <span>~/mtr-validator — python</span>
        </div>
        <pre className="term-body" aria-live="polite">
          <span className="t-dim">$ </span>python validate.py mtr_sample.pdf --spec EN10025-2{"\n"}
          <span className="t-dim">[ocr]   </span>layout → 2 tables, 4 key/value pairs{"\n"}
          <span className="t-dim">[ocr]   </span>extracting fields{"\n"}
          <span className="t-op">{"{"}</span>
          {"\n"}
          {fields.map((f, i) => {
            const pending = i > step;
            const reading = i === step && !done;
            const r = results[f.id];
            const v = values[f.id];
            const isFlash = flash?.id === f.id;
            return (
              <span
                key={f.id + (isFlash ? flash.n : "") + (pending ? "-p" : "")}
                className="ocr-line"
                data-flash={isFlash ? "" : undefined}
                data-pending={pending ? "" : undefined}
                aria-hidden={pending || undefined}
              >
                {"  "}
                <span className="t-key">&quot;{f.key}&quot;</span>
                <span className="t-op">: </span>
                <span className={f.numeric ? "t-num" : "t-str"}>{f.numeric ? v : `"${v}"`}</span>
                <span className="t-op">,</span>
                <span className="t-dim"> # {ruleText(f.rule)} </span>
                {reading ? <span className="t-dim">…</span> : r.ok ? <span className="t-ok">✓</span> : <span className="t-bad">✗ FAIL</span>}
                {"\n"}
              </span>
            );
          })}
          {!done && <span className="caret" />}
          <span className="ocr-end" data-pending={done ? undefined : ""} aria-hidden={!done || undefined}>
            <>
              <span className="t-op">{"}"}</span>
              {"\n"}
              <span className="t-dim">[check] </span>
              {fields.length - fails.length}/{fields.length} passed{edited && <span className="t-dim"> · edited by you</span>}
              {"\n"}
              {fails.length === 0 ? (
                <span className="t-ok">[verdict] ACCEPT · plate released</span>
              ) : (
                <>
                  <span className="t-bad">[verdict] REVIEW</span>
                  <span className="t-dim">
                    {" "}
                    {fails.map((f) => `${f.key} ${results[f.id].why}`).join(" · ")} → QA engineer
                  </span>
                </>
              )}
              {"\n"}
              <span className="t-dim">$ </span>
              {done && <span className="caret" />}
            </>
          </span>
        </pre>
        <div className="term-actions">
          {edited && (
            <button type="button" className="term-btn" onClick={reset}>
              reset sample
            </button>
          )}
          <button type="button" className="term-btn" onClick={rerun} disabled={!done}>
            ↻ rerun
          </button>
        </div>
      </div>
    </div>
  );
}
