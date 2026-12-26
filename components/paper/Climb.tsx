"use client";

import { useEffect, useRef, useState } from "react";
import { stops } from "@/lib/stops";

// Five steps up a paper staircase. Scrolling climbs; the years jump.
export default function Climb() {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);

  const travel = () => {
    const pin = ref.current!.closest<HTMLElement>("[data-pin]")!;
    return { pin, room: pin.offsetHeight - window.innerHeight };
  };
  useEffect(() => {
    const read = () => {
      const { pin, room } = travel();
      const q = Math.min(1, Math.max(0, -pin.getBoundingClientRect().top / room));
      setStep(Math.round(q * (stops.length - 1)));
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, []);

  return (
    <div ref={ref} className="climb">
      <div className="years" role="group" aria-label="Jump to a year">
        {stops.map((s, i) => (
          <button
            key={s.year}
            type="button"
            aria-pressed={i === step}
            onClick={() => {
              const { pin, room } = travel();
              window.scrollTo({ top: pin.offsetTop + (room * i) / (stops.length - 1) });
            }}
          >
            {s.year}
          </button>
        ))}
      </div>
      <div className="climb-text">
        {stops.map((s, i) => (
          <div key={s.year} data-on={i === step ? "" : undefined}>
            {s.items.map((x) => (
              <article key={x.title}>
                <h3>{x.title}</h3>
                <p className="soft">{x.where}<br />{x.when}</p>
                {x.points.length > 1 ? <ul>{x.points.map((p) => <li key={p}>{p}</li>)}</ul> : <p>{x.points[0]}</p>}
              </article>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
