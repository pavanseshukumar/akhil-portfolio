"use client";

import { useEffect, useRef } from "react";

type N = { x: number; y: number; layer: number; act: number };
type E = { a: number; b: number; w: number };
type P = { e: number; t: number; speed: number };

const LAYERS = [5, 8, 11, 11, 8, 4];

// A feed-forward network running forward passes forever. The pointer injects activation.
export default function NeuralField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let nodes: N[] = [];
    let edges: E[] = [];
    let out: number[][] = [];
    const pulses: P[] = [];
    const mouse = { x: -999, y: -999 };
    let raf = 0;
    let visible = true;
    let last = performance.now();
    let spawn = 0;

    const build = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes = [];
      edges = [];
      const padX = w * 0.08;
      const padY = h * 0.1;
      LAYERS.forEach((count, li) => {
        const x = padX + (li / (LAYERS.length - 1)) * (w - padX * 2);
        for (let i = 0; i < count; i++) {
          const y = padY + ((i + 0.5) / count) * (h - padY * 2) + Math.sin(li * 2.3 + i) * 6;
          nodes.push({ x, y, layer: li, act: 0 });
        }
      });
      let seed = 7;
      const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      nodes.forEach((n, i) => {
        nodes.forEach((m, j) => {
          if (m.layer === n.layer + 1 && rand() > 0.38) edges.push({ a: i, b: j, w: rand() * 2 - 1 });
        });
      });
      out = nodes.map((_, i) => edges.map((e, k) => (e.a === i ? k : -1)).filter((k) => k >= 0));
    };

    const fire = (nodeIndex: number, strength = 1) => {
      nodes[nodeIndex].act = Math.min(1, nodes[nodeIndex].act + strength);
      for (const k of out[nodeIndex]) {
        if (Math.random() < 0.45 * strength && pulses.length < 240) {
          pulses.push({ e: k, t: 0, speed: 0.6 + Math.random() * 0.7 });
        }
      }
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);

      spawn += dt;
      if (spawn > 0.35) {
        spawn = 0;
        const inputs = nodes.map((n, i) => (n.layer === 0 ? i : -1)).filter((i) => i >= 0);
        fire(inputs[Math.floor(Math.random() * inputs.length)], 1);
      }

      // pointer excites nearby neurons
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const d = Math.hypot(n.x - mouse.x, n.y - mouse.y);
        if (d < 90 && Math.random() < 0.08) fire(i, 0.8);
      }

      // edges
      for (const e of edges) {
        const a = nodes[e.a];
        const b = nodes[e.b];
        const heat = Math.max(a.act, b.act);
        ctx.strokeStyle = e.w > 0 ? `rgba(57,255,20,${0.05 + heat * 0.25})` : `rgba(122,167,217,${0.04 + heat * 0.2})`;
        ctx.lineWidth = 0.6 + Math.abs(e.w) * 0.6;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      // pulses
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.t += dt * p.speed * 1.6;
        const e = edges[p.e];
        const a = nodes[e.a];
        const b = nodes[e.b];
        if (p.t >= 1) {
          pulses.splice(i, 1);
          if (Math.random() < 0.55) fire(e.b, 0.5);
          else nodes[e.b].act = Math.min(1, nodes[e.b].act + 0.25);
          continue;
        }
        const x = a.x + (b.x - a.x) * p.t;
        const y = a.y + (b.y - a.y) * p.t;
        ctx.fillStyle = e.w > 0 ? "#b4ff9a" : "#a9c8ee";
        ctx.beginPath();
        ctx.arc(x, y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // neurons
      for (const n of nodes) {
        n.act *= 1 - dt * 1.6;
        const r = 3.2 + n.act * 4;
        if (n.act > 0.05) {
          ctx.fillStyle = `rgba(57,255,20,${n.act * 0.18})`;
          ctx.beginPath();
          ctx.arc(n.x, n.y, r * 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = n.act > 0.1 ? `rgba(${120 + n.act * 80},255,${90 + n.act * 60},1)` : "#2a2724";
        ctx.strokeStyle = "rgba(232,226,214,.35)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      if (!reduce && visible) raf = requestAnimationFrame(draw);
    };

    build();
    if (reduce) {
      for (let i = 0; i < nodes.length; i += 3) nodes[i].act = 0.6;
      draw(performance.now());
    } else {
      raf = requestAnimationFrame(draw);
    }

    const onMove = (ev: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = ev.clientX - r.left;
      mouse.y = ev.clientY - r.top;
    };
    const onLeave = () => {
      mouse.x = mouse.y = -999;
    };
    const ro = new ResizeObserver(() => {
      build();
      if (reduce) draw(performance.now());
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible && !reduce) {
        cancelAnimationFrame(raf);
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    });
    io.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    canvas.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} className="neural" aria-hidden />;
}
