import { hash } from "@/lib/highlight";

type Row = {
  graph: string;
  ref?: string;
  type?: string;
  msg?: string;
  date?: string;
  body?: string[];
  tags?: string[];
};

// Career history rendered as `git log --graph`. Newest first.
const rows: Row[] = [
  {
    graph: "*",
    ref: "HEAD -> main",
    type: "feat",
    msg: "Machine Learning Engineer @ L&T Technology Services",
    date: "Jul 2019 → now",
    body: [
      "+ OCR-based Material Test Report validation: lookup 20 min → 2 min",
      "+ Knowledge graphs so SMEs can retrieve facts on windmill parts",
      "+ BERT executive summarizer + question answering over lessons learned",
      "+ Microservices that ship ML models into the existing application, leading 5 interns",
    ],
    tags: ["ocr", "nlp", "bert", "knowledge-graph", "microservices"],
  },
  { graph: "|\\" },
  {
    graph: "| *",
    ref: "pgd-ml-ai",
    type: "study",
    msg: "PG Diploma in ML & AI @ IIIT Bangalore · CGPA 3.8/4",
    date: "→ Sep 2021",
    body: ["+ statistics & EDA, machine learning, NLP, deep learning, reinforcement learning"],
  },
  { graph: "|/" },
  {
    graph: "*",
    type: "release",
    msg: "M.Tech, VLSI & Electronics System Design @ IIIT D&M Kancheepuram · CGPA 8.5/10",
    date: "May 2019",
    body: ["+ teaching assistant: undergraduate product design and VLSI design"],
  },
  {
    graph: "*",
    type: "feat",
    msg: "Data Science Intern, R&D @ L&T Technology Services",
    date: "Jun → Oct 2018",
    body: [
      "+ information retrieval over the organization's knowledge library",
      "+ 10 TB extracted with Apache Tika & OCR → NLP pipeline → Elasticsearch + GloVe embeddings",
      "+ mean time to find information −60% (A/B tested)",
    ],
    tags: ["elasticsearch", "glove", "tika", "ir"],
  },
  {
    graph: "*",
    type: "feat",
    msg: "Research Intern, Home Automation @ Aricent Technologies",
    date: "Dec 2016 → Dec 2017",
    body: [
      "+ research on IoT technologies, protocols and cloud platforms",
      "+ 6LoWPAN mesh prototype: lower energy & data footprint for the home automation PAN",
    ],
    tags: ["iot", "6lowpan"],
  },
  {
    graph: "*",
    type: "init",
    msg: "B.Tech, Electronics & Communication @ IIIT D&M Kancheepuram",
    date: "2014",
    body: ["+ merit scholarship: fee exemption + stipend"],
  },
];

export default function GitLog() {
  return (
    <div className="term gitlog">
      <div className="term-bar">
        <i /><i /><i />
        <span>~/akhil — git log --graph --oneline</span>
      </div>
      <ol className="gl">
        {rows.map((r, i) =>
          r.msg ? (
            <li key={i} className="gl-commit" data-reveal>
              <span className="gl-graph" aria-hidden>
                {r.graph}
              </span>
              <div className="gl-main">
                <p className="gl-line">
                  <span className="gl-hash">{hash(r.msg)}</span>
                  {r.ref && <span className="gl-ref">({r.ref})</span>}
                  <span className="gl-type">{r.type}:</span> <span className="gl-msg">{r.msg}</span>
                  <span className="gl-date">{r.date}</span>
                </p>
                {r.body && (
                  <ul className="gl-body">
                    {r.body.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
                {r.tags && (
                  <p className="gl-tags">
                    {r.tags.map((t) => (
                      <span key={t}>#{t}</span>
                    ))}
                  </p>
                )}
              </div>
            </li>
          ) : (
            <li key={i} className="gl-edge" aria-hidden>
              <span className="gl-graph">{r.graph}</span>
            </li>
          ),
        )}
      </ol>
    </div>
  );
}
