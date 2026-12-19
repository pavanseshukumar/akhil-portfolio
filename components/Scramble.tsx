"use client";

import { useEffect, useState } from "react";

const GLYPHS = "01░▒▓<>/\\{}[]=+*#%&$@ABCDEFXYZ";

// Decodes text from random glyphs on load. Screen readers get the real text.
export default function Scramble({ text, delay = 0 }: { text: string; delay?: number }) {
  const [out, setOut] = useState(text);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let raf = 0;
    const start = performance.now() + delay;
    const total = 26;
    const loop = (now: number) => {
      if (now < start) {
        raf = requestAnimationFrame(loop);
        return;
      }
      frame++;
      const settled = Math.floor((frame / total) * text.length);
      setOut(
        text
          .split("")
          .map((ch, i) => (ch === " " || i < settled ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join(""),
      );
      if (settled < text.length) raf = requestAnimationFrame(loop);
      else setOut(text);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [text, delay]);

  return (
    <>
      <span className="sr">{text}</span>
      <span aria-hidden>{out}</span>
    </>
  );
}
