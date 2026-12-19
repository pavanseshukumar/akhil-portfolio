import type { ReactNode } from "react";
import { Code } from "@/lib/highlight";

// A notebook cell: plain-language heading, the code that "produces" it, then the output.
export default function Cell({
  n,
  id,
  title,
  lede,
  code,
  children,
  className,
}: {
  n: number;
  id?: string;
  title: string;
  lede?: ReactNode;
  code: string;
  children: ReactNode;
  className?: string;
}) {
  const hid = `cell-${n}`;
  return (
    <section className={`cell ${className ?? ""}`} id={id} aria-labelledby={hid}>
      <header className="cell-head" data-reveal>
        <h2 id={hid}>{title}</h2>
        {lede && <p className="cell-lede">{lede}</p>}
      </header>
      <div className="cell-in" data-reveal>
        <span className="cell-prompt" aria-hidden>
          In [{n}]:
        </span>
        <pre>
          <Code>{code}</Code>
        </pre>
      </div>
      <div className="cell-out" data-reveal>
        <span className="cell-prompt cell-prompt-out" aria-hidden>
          Out[{n}]:
        </span>
        <div className="cell-body">{children}</div>
      </div>
    </section>
  );
}
