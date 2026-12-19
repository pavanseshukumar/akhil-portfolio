import type { ReactNode } from "react";

// Tiny syntax highlighter for the Python / Cypher / shell snippets on the page.
const KEYWORDS = new Set([
  "def", "return", "import", "from", "for", "in", "if", "else", "class", "as", "with", "lambda",
  "True", "False", "None", "and", "or", "not", "MATCH", "RETURN", "WHERE", "LIMIT", "await", "async",
]);

const TOKEN =
  /(#[^\n]*|\/\/[^\n]*)|("[^"\n]*"|'[^'\n]*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][\w]*)(?=\s*\()|([A-Za-z_][\w]*)|(\S)/g;

export function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of code.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) out.push(code.slice(last, at));
    const [text, comment, str, num, fn, word] = m;
    let cls = "";
    if (comment) cls = "tk-com";
    else if (str) cls = "tk-str";
    else if (num) cls = "tk-num";
    else if (fn) cls = KEYWORDS.has(fn) ? "tk-key" : "tk-fn";
    else if (word) cls = KEYWORDS.has(word) ? "tk-key" : /^[A-Z]/.test(word) ? "tk-type" : "";
    else cls = /[=+\-*/<>:.,()[\]{}]/.test(text) ? "tk-op" : "";
    out.push(cls ? <span key={i++} className={cls}>{text}</span> : text);
    last = at + text.length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

export function Code({ children }: { children: string }) {
  return <code>{highlight(children)}</code>;
}

// Deterministic pseudo-random numbers, so server and client render the same thing.
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

export function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
}
