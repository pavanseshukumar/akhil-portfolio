"use client";

import { useEffect, useRef, useState } from "react";
import { Arrow } from "@/components/Icons";
import { projects } from "@/app/data";

const n = projects.length;
const COPIES = 5, first = 2 * n; // first: where the middle copy starts

// One project per swipe, round and round. The list is laid out five times; whenever it comes to rest in an outer copy
// it hops to the same project in the middle one, so there is always more on both sides.
// The scene reads this list's scroll position, so the sheets follow the finger.
export default function ProjectList() {
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(0);
  const touching = useRef(false), timer = useRef(0);
  const goal = useRef(-1); // where the arrows are heading, so quick taps add up
  useEffect(() => {
    const el = list.current!;
    el.scrollTo({ left: first * el.clientWidth, behavior: "instant" });
    return () => window.clearTimeout(timer.current);
  }, []);

  const rest = () => {
    goal.current = -1;
    const el = list.current!, at = el.scrollLeft / el.clientWidth, i = Math.round(at);
    if (touching.current || Math.abs(at - i) > 0.02 || (i >= first && i < first + n)) return;
    el.scrollTo({ left: (first + (i % n)) * el.clientWidth, behavior: "instant" });
  };
  const settle = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(rest, 120);
  };
  const swiped = () => {
    const el = list.current!;
    setOpen(Math.round(el.scrollLeft / el.clientWidth) % n);
    settle();
  };
  const turn = (by: number) => {
    const el = list.current!, still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const to = Math.min(COPIES * n - 1, Math.max(0, (goal.current < 0 ? Math.round(el.scrollLeft / el.clientWidth) : goal.current) + by));
    goal.current = to;
    el.scrollTo({ left: to * el.clientWidth, behavior: still ? "instant" : "smooth" });
  };
  // Tapping a sheet that peeks in from the side brings it to the front.
  const tapped = (e: React.MouseEvent) => {
    if (!(e.target instanceof HTMLLIElement) || window.innerHeight <= 500) return;
    const off = e.clientX - window.innerWidth / 2, half = Math.min(window.innerHeight * 0.19, window.innerWidth * 0.36);
    if (Math.abs(off) > half) turn(Math.sign(off));
  };
  const touch = (e: React.TouchEvent) => {
    touching.current = e.touches.length > 0;
    goal.current = -1;
    settle();
  };
  return (
    <div className="deck">
      <div className="deck-bar" role="group" aria-label="Browse projects">
        <p aria-live="polite">{open + 1} of {n}</p>
        <button type="button" aria-label="Previous project" onClick={() => turn(-1)}><Arrow back /></button>
        <button type="button" aria-label="Next project" onClick={() => turn(1)}><Arrow /></button>
      </div>
      <ul ref={list} className="projects" tabIndex={0} aria-label="Projects" onScroll={swiped} onClick={tapped} onTouchStart={touch} onTouchEnd={touch} onTouchCancel={touch}>
        {Array.from({ length: COPIES }, (_, copy) => projects.map((p) => (
          <li key={copy + p.title} aria-hidden={copy !== 2 || undefined}>
            <h3>{p.title}</h3>
            <p>{p.detail}</p>
            <p className="soft">{p.tools.join(", ")}</p>
          </li>
        )))}
      </ul>
    </div>
  );
}
