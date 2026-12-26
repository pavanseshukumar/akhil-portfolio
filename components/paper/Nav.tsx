"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Swap } from "@/components/Icons";

const items = [
  ["work", "Work"],
  ["path", "Path"],
  ["projects", "Projects"],
  ["contact", "Contact"],
] as const;

// A strip of paper that stays on top. A marker highlights the section you are in, or the link you point at.
export default function Nav() {
  const list = useRef<HTMLUListElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const [here, setHere] = useState("");
  const [over, setOver] = useState("");
  const [past, setPast] = useState(false); // past the opening, where the big name is
  const [away, setAway] = useState(false); // small screens hide the strip while scrolling down

  useEffect(() => {
    let last = window.scrollY;
    const read = () => {
      const y = window.scrollY, line = window.innerHeight * 0.45;
      let now = "";
      for (const [id] of items) if (document.getElementById(id)!.getBoundingClientRect().top <= line) now = id;
      // The tools list between Projects and Contact belongs to neither.
      if (now === "projects" && document.querySelector(".tools")!.getBoundingClientRect().top <= line) now = "";
      if (y + window.innerHeight >= document.documentElement.scrollHeight - 2) now = "contact";
      setHere(now);
      setPast(y > window.innerHeight * 0.6);
      if (y < 80) setAway(false);
      else if (Math.abs(y - last) > 6) setAway(y > last);
      if (Math.abs(y - last) > 6) last = y;
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, []);

  const on = over || here;
  useEffect(() => {
    const move = () => {
      const link = list.current!.querySelector<HTMLElement>(`[href="#${on}"]`), m = marker.current!;
      m.toggleAttribute("data-on", !!link);
      if (!link) return;
      m.style.width = `${link.offsetWidth}px`;
      m.style.transform = `translateX(${link.offsetLeft}px)`;
    };
    move();
    const watch = new ResizeObserver(move);
    watch.observe(list.current!);
    return () => watch.disconnect();
  }, [on]);

  return (
    <nav className="bar" aria-label="Main" data-past={past ? "" : undefined} data-away={away ? "" : undefined}>
      <span className="bar-sheet" aria-hidden />
      <a className="bar-home" href="#top" aria-label="Akhil Ram, back to the top">
        <svg viewBox="8 12 82 76" width="26" height="24" aria-hidden>
          <path d="M84 18 14 47l25 10z" fill="#2a5ce4" />
          <path d="M84 18 39 57l3 25 13-17z" fill="#14245e" />
          <path d="M84 18 46 60l25 13z" fill="#7d9bf3" />
        </svg>
        <span><b>Akhil Ram</b></span>
      </a>
      <div className="bar-links" onPointerLeave={() => setOver("")}>
        <span ref={marker} className="bar-marker" aria-hidden />
        <ul ref={list}>
        {items.map(([id, label]) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={here === id ? "location" : undefined}
              onPointerEnter={(e) => e.pointerType === "mouse" && setOver(id)}
              onFocus={(e) => e.currentTarget.matches(":focus-visible") && setOver(id)}
              onBlur={() => setOver("")}
            >
              {label}
            </a>
          </li>
        ))}
        </ul>
      </div>
      {/* The two designs have separate root layouts, so this is a full page load and prefetching would be wasted. */}
      <Link className="bar-swap" href="/" prefetch={false} aria-label="Switch to the notebook design" title="Switch to the notebook design">
        <Swap />
        <span>Notebook design</span>
      </Link>
    </nav>
  );
}
