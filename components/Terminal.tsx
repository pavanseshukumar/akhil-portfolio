"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { education, jobs, profile, projects, skills } from "@/app/data";

type Line = { id: number; node: ReactNode };

const LOGO = String.raw`    ___    ____
   /   |  / __ \
  / /| | / /_/ /
 / ___ |/ _, _/
/_/  |_/_/ |_|  `;

const PROMPT = (
  <>
    <span className="t-ok">guest@akhil</span>
    <span className="t-dim">:</span>
    <span className="t-blue">~</span>
    <span className="t-dim">$ </span>
  </>
);

function neofetch() {
  const rows: [string, string][] = [
    ["OS", "Human 1.0 (Chennai, IN)"],
    ["Host", "L&T Technology Services"],
    ["Role", profile.role],
    ["Uptime", "ML engineer since Jul 2019"],
    ["Shell", "python3"],
    ["Packages", `${skills.reduce((n, s) => n + s.items.length, 0)} (pip)`],
    ["Focus", "OCR · NLP · knowledge graphs · search"],
    ["Edu", "IIIT Bangalore · IIIT D&M Kancheepuram"],
    ["Contact", profile.email],
  ];
  return (
    <div className="neo">
      <pre className="neo-logo">{LOGO}</pre>
      <div>
        <p>
          <span className="t-ok">akhil</span>@<span className="t-ok">portfolio</span>
        </p>
        <p className="t-dim">-----------------</p>
        {rows.map(([k, v]) => (
          <p key={k}>
            <span className="t-key">{k}</span>: {v}
          </p>
        ))}
        <p className="neo-swatch" aria-hidden>
          {["#0e0d0c", "#39ff14", "#5fd7c3", "#f2c14e", "#7aa7d9", "#c792ea", "#e8e2d6"].map((c) => (
            <i key={c} style={{ background: c }} />
          ))}
        </p>
      </div>
    </div>
  );
}

const HELP: [string, string][] = [
  ["whoami", "who is this"],
  ["neofetch", "system info, but for a person"],
  ["experience", "work history"],
  ["projects", "list projects"],
  ["skills", "cat requirements.txt"],
  ["education", "where he studied"],
  ["contact", "how to reach him"],
  ["resume", "open résumé (PDF)"],
  ["sudo hire-akhil", "you know you want to"],
  ["clear", "clear the screen"],
];

function run(raw: string): ReactNode | "clear" {
  const cmd = raw.trim();
  const [c, ...args] = cmd.split(/\s+/);
  switch (c) {
    case "":
      return null;
    case "help":
    case "?":
      return (
        <div className="t-table">
          {HELP.map(([k, v]) => (
            <p key={k}>
              <span className="t-key">{k.padEnd(18, " ")}</span>
              <span className="t-dim">{v}</span>
            </p>
          ))}
        </div>
      );
    case "whoami":
      return (
        <p>
          {profile.name}: {profile.role.toLowerCase()} in {profile.location}. Builds OCR, NLP, knowledge graph and search
          systems that turn engineering documents into answers.
        </p>
      );
    case "neofetch":
      return neofetch();
    case "experience":
    case "jobs":
      return (
        <div>
          {jobs.map((j) => (
            <p key={j.role}>
              <span className="t-num">{`${j.start} – ${j.end}`.padEnd(22, " ")}</span>
              {j.role} <span className="t-dim">@ {j.company}</span>
            </p>
          ))}
        </div>
      );
    case "ls":
    case "projects":
      return (
        <div className="t-cols">
          {projects.map((p) => (
            <span key={p.file} className={p.file.endsWith(".py") ? "t-ok" : "t-blue"}>
              {p.file}
            </span>
          ))}
        </div>
      );
    case "skills":
    case "pip":
      return (
        <div>
          {skills.map((s) => (
            <p key={s.group}>
              <span className="t-com"># {s.group.toLowerCase()}</span>
              {"\n"}
              {s.items.join("  ")}
            </p>
          ))}
        </div>
      );
    case "cat":
      if (args[0] === "requirements.txt") return run("skills");
      return <p className="t-bad">cat: {args[0] ?? ""}: try `cat requirements.txt`</p>;
    case "education":
      return (
        <div>
          {education.map((e) => (
            <p key={e.degree}>
              <span className="t-num">{e.grade.padEnd(18, " ")}</span>
              {e.degree} <span className="t-dim">@ {e.school}</span>
            </p>
          ))}
        </div>
      );
    case "contact":
    case "email":
      return (
        <p>
          email → <a href={`mailto:${profile.email}`}>{profile.email}</a>
          {Object.entries(profile.links)
            .filter(([, u]) => u)
            .map(([n, u]) => (
              <span key={n}>
                {"  "}
                {n.toLowerCase()} → <a href={u} target="_blank" rel="noopener">{u}</a>
              </span>
            ))}
        </p>
      );
    case "resume":
    case "cv":
      return (
        <p>
          opening <a href={profile.resume} target="_blank" rel="noopener">Akhil_Ram_Resume.pdf</a> …
        </p>
      );
    case "sudo":
      if (args.join(" ") === "hire-akhil" || args.join(" ") === "hire akhil")
        return (
          <div>
            <p className="t-dim">[sudo] password for guest: ********</p>
            <p className="t-ok">✓ permission granted.</p>
            <p>
              next step → <a href={`mailto:${profile.email}?subject=Let%27s%20work%20together`}>write to {profile.email}</a>
            </p>
          </div>
        );
      return <p className="t-bad">guest is not in the sudoers file. This incident will be reported.</p>;
    case "rm":
      return <p className="t-bad">nice try.</p>;
    case "echo":
      return <p>{args.join(" ")}</p>;
    case "date":
      return <p>{new Date().toString()}</p>;
    case "exit":
      return <p className="t-dim">there is no escape. try `contact` instead.</p>;
    case "python":
    case "python3":
      return <p>Python 3 · import this → <span className="t-str">&quot;Readability counts.&quot;</span></p>;
    case "clear":
      return "clear";
    default:
      return (
        <p>
          <span className="t-bad">command not found: {c}</span> <span className="t-dim">· type `help`</span>
        </p>
      );
  }
}

export default function Terminal() {
  const [lines, setLines] = useState<Line[]>([
    { id: 0, node: <p className="t-dim">Last login: from the internet · type `help` to see commands</p> },
    {
      id: 1,
      node: (
        <>
          <p>
            {PROMPT}neofetch
          </p>
          {neofetch()}
        </>
      ),
    },
  ]);
  const [value, setValue] = useState("");
  const [hist, setHist] = useState<string[]>([]);
  const [hi, setHi] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const nextId = useRef(2);

  useEffect(() => {
    body.current?.scrollTo({ top: body.current.scrollHeight });
  }, [lines]);

  const submit = (cmd: string) => {
    const out = run(cmd);
    if (out === "clear") {
      setLines([]);
    } else {
      const id = nextId.current++;
      setLines((ls) => [
        ...ls,
        {
          id,
          node: (
            <>
              <p>
                {PROMPT}
                {cmd}
              </p>
              {out}
            </>
          ),
        },
      ]);
    }
    if (cmd.trim()) setHist((h) => [cmd, ...h].slice(0, 50));
    setHi(-1);
    setValue("");
  };

  const quick = ["help", "whoami", "projects", "skills", "sudo hire-akhil"];

  return (
    <div className="term shell" onClick={() => input.current?.focus()}>
      <div className="term-bar">
        <i /><i /><i />
        <span>guest@akhil: ~ — zsh</span>
      </div>
      <div className="shell-body" ref={body} aria-live="polite">
        {lines.map((l) => (
          <div key={l.id} className="shell-block">
            {l.node}
          </div>
        ))}
        <form
          className="shell-input"
          onSubmit={(e) => {
            e.preventDefault();
            submit(value);
          }}
        >
          <label htmlFor="shell-in">{PROMPT}</label>
          <input
            id="shell-in"
            ref={input}
            value={value}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label="Terminal command"
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowUp") {
                e.preventDefault();
                const n = Math.min(hi + 1, hist.length - 1);
                if (n >= 0) {
                  setHi(n);
                  setValue(hist[n]);
                }
              } else if (e.key === "ArrowDown") {
                e.preventDefault();
                const n = hi - 1;
                setHi(n);
                setValue(n >= 0 ? hist[n] : "");
              } else if (e.key === "Tab") {
                const m = HELP.map(([k]) => k).find((k) => value && k.startsWith(value));
                if (m) {
                  e.preventDefault();
                  setValue(m);
                }
              } else if (e.key === "l" && e.ctrlKey) {
                e.preventDefault();
                setLines([]);
              }
            }}
          />
        </form>
      </div>
      <div className="shell-quick">
        {quick.map((q) => (
          <button key={q} type="button" onClick={(e) => { e.stopPropagation(); submit(q); }}>
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}
