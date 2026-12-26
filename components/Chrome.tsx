"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { profile } from "@/app/data";
import { Swap } from "@/components/Icons";

const sections = [
  { id: "top", label: "home", file: "README.md", n: "~" },
  { id: "metrics", label: "impact", file: "metrics.json", n: "1" },
  { id: "ocr", label: "ocr pipeline", file: "validate.py", n: "2" },
  { id: "graph", label: "knowledge graph", file: "graph.cypher", n: "3" },
  { id: "qa", label: "question answering", file: "bert_qa.py", n: "4" },
  { id: "experience", label: "experience", file: "git log", n: "5" },
  { id: "projects", label: "projects", file: "projects/", n: "6" },
  { id: "stack", label: "stack", file: "requirements.txt", n: "7" },
  { id: "contact", label: "contact", file: "zsh", n: "8" },
];

type Action = { label: string; hint: string; run: () => void };

const links = [
  { href: "#ocr", label: "work", ids: ["metrics", "ocr", "graph", "qa"] },
  { href: "#experience", label: "experience", ids: ["experience"] },
  { href: "#projects", label: "projects", ids: ["projects"] },
  { href: "#stack", label: "stack", ids: ["stack"] },
  { href: "#contact", label: "contact", ids: ["contact"] },
];

const noop = () => () => {};
const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

export default function Chrome() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const [current, setCurrent] = useState("top");
  const [pct, setPct] = useState(0);
  const [time, setTime] = useState("");
  const [toast, setToast] = useState("");
  const [seen, setSeen] = useState<Set<string>>(() => new Set(["top"]));
  const [sheet, setSheet] = useState(false);
  const [scrub, setScrub] = useState<number | null>(null);
  const press = useRef<{ timer?: number; x: number; y: number; scrubbing: boolean; skipClick: boolean }>({
    x: 0,
    y: 0,
    scrubbing: false,
    skipClick: false,
  });
  const panelRef = useRef<HTMLElement>(null);

  // Which section label is nearest the finger, measured against the panel rows.
  const indexAt = (y: number) => {
    const rows = panelRef.current?.querySelectorAll("a");
    if (!rows || rows.length === 0) return 0;
    let best = 0;
    let dist = Infinity;
    rows.forEach((row, i) => {
      const r = row.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - y);
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    return best;
  };
  const jump = (i: number) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(sections[i].id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };
  const dialog = useRef<HTMLDialogElement>(null);
  const mod = useSyncExternalStore(noop, () => (isMac() ? "⌘" : "Ctrl"), () => "Ctrl");

  const actions: Action[] = useMemo(
    () => [
      ...sections.map((s) => ({
        label: `Go to ${s.label}`,
        hint: s.file,
        run: () => document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth" }),
      })),
      {
        label: "Copy email address",
        hint: profile.email,
        run: () => {
          navigator.clipboard?.writeText(profile.email);
          setToast("email copied to clipboard");
        },
      },
      { label: "Open résumé (PDF)", hint: "resume.pdf", run: () => window.open(profile.resume, "_blank", "noopener") },
      { label: "Switch to the paper design", hint: "/paper", run: () => router.push("/paper") },
      { label: "Write an email", hint: "mailto:", run: () => (window.location.href = `mailto:${profile.email}`) },
    ],
    [router],
  );

  const shown = actions.filter((a) => (a.label + a.hint).toLowerCase().includes(q.toLowerCase()));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "Escape") setSheet(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            const id = e.target.id;
            setCurrent(id);
            setSeen((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
          }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setPct(max > 0 ? Math.round((window.scrollY / max) * 100) : 0);
    };
    const tick = () =>
      setTime(
        new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date()),
      );
    tick();
    onScroll();
    const id = window.setInterval(tick, 30000);
    window.addEventListener("scroll", onScroll, { passive: true });
    // a note for the curious
    console.log(
      "%c  akhil.ram  %c ML engineer · OCR · NLP · knowledge graphs\n%cYou opened the console. You're our kind of person → " + profile.email,
      "background:#39ff14;color:#0e0d0c;font-weight:700;padding:2px 4px",
      "color:#e8e2d6",
      "color:#5fd7c3",
    );
    return () => {
      io.disconnect();
      window.clearInterval(id);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(""), 1800);
    return () => window.clearTimeout(t);
  }, [toast]);

  const file = sections.find((s) => s.id === current)?.file ?? "README.md";

  return (
    <>
      <header className="topbar" data-scrolled={pct > 0 ? "" : undefined}>
        <a href="#top" className="topbar-home" onClick={() => setSheet(false)}>
          <span className="t-dim">~/</span>akhil-ram
        </a>
        <nav className="topbar-links" aria-label="Main">
          {links.map((l) => (
            <a key={l.href} href={l.href} aria-current={l.ids.includes(current) ? "location" : undefined}>
              {l.label}
            </a>
          ))}
        </nav>
        <button type="button" className="topbar-search" onClick={() => setOpen(true)} aria-label="Open command palette">
          <span>search</span>
          <kbd>{mod}</kbd>
          <kbd>K</kbd>
        </button>
        {/* The two designs have separate root layouts, so this is a full page load and prefetching would be wasted. */}
        <Link className="topbar-swap" href="/paper" prefetch={false} aria-label="Switch to the paper design">
          <Swap />
          <span>
            paper<span className="topbar-swap-more"> design</span>
          </span>
        </Link>
        <a className="topbar-cta" href="#contact" aria-current={current === "contact" ? "location" : undefined}>
          contact
        </a>
      </header>

      <dialog
        ref={dialog}
        className="kbar"
        aria-label="Command palette"
        onClose={() => {
          setOpen(false);
          setQ("");
          setSel(0);
        }}
        onClick={(e) => {
          if (e.target === dialog.current) setOpen(false);
        }}
      >
        <div className="kbar-box">
          <input
            autoFocus
            value={q}
            placeholder="Type a command or section…"
            aria-label="Search commands"
            onChange={(e) => {
              setQ(e.target.value);
              setSel(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setSel((s) => Math.min(s + 1, shown.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setSel((s) => Math.max(s - 1, 0));
              } else if (e.key === "Enter" && shown[sel]) {
                e.preventDefault();
                setOpen(false);
                shown[sel].run();
              }
            }}
          />
          <ul role="listbox" aria-label="Commands">
            {shown.map((a, i) => (
              <li key={a.label} role="option" aria-selected={i === sel}>
                <button
                  type="button"
                  onMouseEnter={() => setSel(i)}
                  onClick={() => {
                    setOpen(false);
                    a.run();
                  }}
                >
                  <span>{a.label}</span>
                  <span className="t-dim">{a.hint}</span>
                </button>
              </li>
            ))}
            {shown.length === 0 && <li className="t-dim kbar-empty">No matching commands</li>}
          </ul>
          <p className="kbar-foot t-dim">↑↓ navigate · ↵ run · esc close</p>
        </div>
      </dialog>

      <nav className="outline" aria-label="Notebook outline">
        <p className="outline-count t-dim" aria-hidden>
          {seen.size - 1}/{sections.length - 1}
        </p>
        <ol>
          {sections.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={current === s.id ? "location" : undefined}
                data-seen={seen.has(s.id) ? "" : undefined}
              >
                <span className="outline-n">{s.n === "~" ? "~" : `[${s.n}]`}</span>
                <span className="outline-label">{s.label}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="lines" data-open={sheet ? "" : undefined}>
        {sheet && <button type="button" className="lines-scrim" aria-label="Close sections" onClick={() => setSheet(false)} />}
        <nav className="lines-panel" id="lines-panel" aria-label="Sections" hidden={!sheet} ref={panelRef}>
          <ol>
            {sections.map((s, i) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  aria-current={current === s.id ? "location" : undefined}
                  data-seen={seen.has(s.id) ? "" : undefined}
                  data-scrub={scrub === i ? "" : undefined}
                  onClick={() => setSheet(false)}
                >
                  <span className="lines-n">{s.n === "~" ? "~" : `[${s.n}]`}</span>
                  <span className="lines-label">{s.label}</span>
                </a>
              </li>
            ))}
          </ol>
          <p className="lines-tip t-dim">tip: hold the lines and slide to jump</p>
        </nav>
        <button
          type="button"
          className="lines-hit"
          aria-expanded={sheet}
          aria-controls="lines-panel"
          aria-label={`Sections, now at ${sections.find((s) => s.id === current)?.label}`}
          onClick={() => {
            if (press.current.skipClick) {
              press.current.skipClick = false;
              return;
            }
            setSheet((v) => !v);
          }}
          onContextMenu={(e) => e.preventDefault()}
          onPointerDown={(e) => {
            const p = press.current;
            p.x = e.clientX;
            p.y = e.clientY;
            p.scrubbing = false;
            e.currentTarget.setPointerCapture(e.pointerId);
            window.clearTimeout(p.timer);
            p.timer = window.setTimeout(() => {
              p.scrubbing = true;
              setSheet(true);
              navigator.vibrate?.(8);
              requestAnimationFrame(() => setScrub(indexAt(p.y)));
            }, 320);
          }}
          onPointerMove={(e) => {
            const p = press.current;
            p.y = e.clientY;
            if (p.scrubbing) {
              setScrub(indexAt(e.clientY));
            } else if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > 12) {
              window.clearTimeout(p.timer);
            }
          }}
          onPointerUp={() => {
            const p = press.current;
            window.clearTimeout(p.timer);
            if (p.scrubbing) {
              p.scrubbing = false;
              p.skipClick = true;
              if (scrub !== null) jump(scrub);
              setScrub(null);
              setSheet(false);
            }
          }}
          onPointerCancel={() => {
            const p = press.current;
            window.clearTimeout(p.timer);
            p.scrubbing = false;
            setScrub(null);
          }}
        >
          {sections.map((s, i) => (
            <i
              key={s.id}
              data-active={current === s.id ? "" : undefined}
              data-seen={seen.has(s.id) ? "" : undefined}
              data-scrub={scrub === i ? "" : undefined}
            />
          ))}
        </button>
      </div>

      <footer className="status" aria-label="Status bar">
        <span className="st-branch">⎇ main</span>
        <span className="st-ok">● ready</span>
        <span className="st-file">{file}</span>
        <span className="st-grow" />
        <span className="st-hide">python 3</span>
        <span className="st-hide">UTF-8</span>
        <span>{pct}%</span>
        <span className="st-hide">IST {time}</span>
        <button type="button" onClick={() => setOpen(true)}>
          {mod}+K commands
        </button>
      </footer>

      <p className="toast" role="status" data-on={toast ? "" : undefined}>
        {toast}
      </p>
    </>
  );
}
