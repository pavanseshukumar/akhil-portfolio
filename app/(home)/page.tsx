import BertQA from "@/components/BertQA";
import Cell from "@/components/Cell";
import Chrome from "@/components/Chrome";
import GitLog from "@/components/GitLog";
import KnowledgeGraph from "@/components/KnowledgeGraph";
import LossCurve from "@/components/LossCurve";
import ModelZoo from "@/components/ModelZoo";
import NeuralField from "@/components/NeuralField";
import OcrPipeline from "@/components/OcrPipeline";
import Reveal from "@/components/Reveal";
import Scramble from "@/components/Scramble";
import Terminal from "@/components/Terminal";
import { education, profile, projects, skills } from "@/app/data";

export default function Home() {
  let ln = 0;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: profile.name,
            jobTitle: profile.role,
            email: `mailto:${profile.email}`,
            address: { "@type": "PostalAddress", addressLocality: "Chennai", addressCountry: "IN" },
            worksFor: { "@type": "Organization", name: "L&T Technology Services" },
            alumniOf: [
              { "@type": "CollegeOrUniversity", name: "IIIT Bangalore" },
              { "@type": "CollegeOrUniversity", name: "IIIT D&M Kancheepuram" },
            ],
            knowsAbout: ["Machine learning", "NLP", "OCR", "Knowledge graphs", "Information retrieval", "BERT"],
            sameAs: Object.values(profile.links).filter(Boolean),
          }).replace(/</g, "\\u003c"),
        }}
      />
      <Reveal />
      <Chrome />
      <a className="skip" href="#main">
        Skip to content
      </a>

      <header className="hero" id="top">

        <div className="hero-grid">
          <div className="hero-copy">
            <div className="hero-head">
              <p className="hero-prompt">
                <span className="t-ok">➜</span> <span className="t-blue">~</span> whoami
              </p>
              <h1 className="hero-name">
                <Scramble text={profile.name} />
                <span className="hero-cursor" aria-hidden>
                  _
                </span>
              </h1>
              <p className="hero-tag">
                <span className="hero-tag-role">{profile.role}</span>
                <span className="hero-tag-at">
                  <span className="t-dim">@</span> L&amp;T Technology Services
                </span>
              </p>
            </div>

            <p className="hero-role">
              I build models that read engineering documents: OCR, knowledge graphs, search and question answering.
            </p>

            <dl className="card">
              <div>
                <dt>model</dt>
                <dd>akhil-ram · ML engineer since 2019</dd>
              </div>
              <div>
                <dt>task</dt>
                <dd>document-understanding, information-retrieval</dd>
              </div>
              <div>
                <dt>trained_on</dt>
                <dd>L&amp;T Technology Services · IIIT Bangalore · IIIT D&amp;M</dd>
              </div>
              <div>
                <dt>runtime</dt>
                <dd>python · tensorflow · transformers · docker</dd>
              </div>
              <div>
                <dt>region</dt>
                <dd>{profile.location}</dd>
              </div>
            </dl>

            <div className="hero-actions">
              <a className="btn btn-hot" href={`mailto:${profile.email}`}>
                <span className="t-dim">$</span> contact --now
              </a>
              <a className="btn" href={profile.resume} target="_blank" rel="noopener">
                resume.pdf <span aria-hidden>↗</span>
              </a>
            </div>
          </div>

          <div className="hero-viz">
            <div className="viz-frame">
              <div className="viz-bar">
                <span>forward_pass.live</span>
                <span className="t-dim">layers [5, 8, 11, 11, 8, 4] · move your cursor</span>
              </div>
              <NeuralField />
              <div className="viz-io" aria-hidden>
                <span>pdfs · scans · reports</span>
                <span>answers →</span>
              </div>
              <LossCurve />
            </div>
          </div>
        </div>

        <a className="hero-scroll" href="#metrics">
          <span className="t-dim">#</span> scroll to run all cells <span aria-hidden>↓</span>
        </a>
      </header>

      <main id="main">
        <Cell
          n={1}
          id="metrics"
          title="Impact, measured"
          lede="Three numbers from shipped systems."
          code={'akhil.evaluate(production=True)'}
        >
          <div className="metrics">
            <figure className="metric" data-reveal>
              <figcaption>Material Test Report lookup</figcaption>
              <p className="metric-num">
                20<small>min</small> <span className="t-hot">→</span> 2<small>min</small>
              </p>
              <div className="metric-bars" aria-hidden>
                <span className="mb-before" />
                <span className="mb-after" />
              </div>
              <p className="metric-note t-dim">10× faster · OCR + rule validation</p>
            </figure>
            <figure className="metric" data-reveal>
              <figcaption>Knowledge extracted &amp; indexed</figcaption>
              <p className="metric-num">
                10<small>TB</small>
              </p>
              <div className="metric-blocks" aria-hidden>
                {Array.from({ length: 10 }, (_, i) => (
                  <i key={i} style={{ "--i": i } as React.CSSProperties} />
                ))}
              </div>
              <p className="metric-note t-dim">Tika + OCR → NLP → Elasticsearch + GloVe</p>
            </figure>
            <figure className="metric" data-reveal>
              <figcaption>Time to find information</figcaption>
              <p className="metric-num">
                −60<small>%</small>
              </p>
              <div className="metric-bars metric-bars-ab" aria-hidden>
                <span className="mb-a">A</span>
                <span className="mb-b">B</span>
              </div>
              <p className="metric-note t-dim">measured with an A/B test</p>
            </figure>
          </div>
        </Cell>

        <Cell
          n={2}
          id="ocr"
          title="Reading certificates so engineers don’t have to"
          lede={
            <>
              The real system cut Material Test Report lookup from 20 minutes to 2. Here’s the idea on a{" "}
              <strong>sample</strong> certificate: detect fields, extract JSON, validate against the spec.
            </>
          }
          code={'report = ocr.extract("mtr_sample.pdf")\nvalidate(report, spec="EN 10025-2 S355J2+N")'}
        >
          <OcrPipeline />
        </Cell>

        <Cell
          n={3}
          id="graph"
          title="Every fact about a part, one hop away"
          lede="Knowledge graphs let subject-matter experts ask about any windmill part and see what connects to it. Drag the nodes, run a query. (Textbook turbine parts, not company data.)"
          code={"graph = KnowledgeGraph.from_documents(lessons, specs)\ngraph.query(cypher)"}
          className="cell-wide"
        >
          <KnowledgeGraph />
        </Cell>

        <Cell
          n={4}
          id="qa"
          title="Ask the lessons learned"
          lede="A BERT-based summarizer and question answering system over the organization’s lessons learned. The model scores every token as a possible start and end of the answer, then lifts the best span. (Sample note and illustrative scores.)"
          code={'qa = pipeline("question-answering", model="bert-base")\nqa(question=q, context=lesson)'}
          className="cell-dark"
        >
          <BertQA />
        </Cell>

        <Cell
          n={5}
          id="experience"
          title="Commit history"
          lede="Five years of shipping ML into engineering workflows, plus the studies alongside."
          code={"!git log --graph --oneline --all"}
        >
          <GitLog />
        </Cell>

        <Cell
          n={6}
          id="projects"
          title="Model zoo"
          lede="Side projects across prediction, recommendation, analysis and sensor fusion. Plots are sketches of each approach."
          code={'sorted(glob("projects/*"), key=lambda p: p.kind)'}
        >
          <ModelZoo projects={projects} />
        </Cell>

        <Cell
          n={7}
          id="stack"
          title="Stack & training data"
          lede="What he builds with, and where he learned it."
          code={"!cat requirements.txt education.yaml"}
        >
          <div className="panes">
            <div className="term pane" data-reveal>
              <div className="term-bar">
                <i /><i /><i />
                <span>requirements.txt</span>
              </div>
              <ol className="editor">
                {skills.flatMap((s, si) => [
                  <li key={s.group} data-ln={++ln}>
                    <span className="t-com"># {s.group.toLowerCase()}</span>
                  </li>,
                  ...s.items.map((it) => (
                    <li key={s.group + it} data-ln={++ln}>
                      <span className="t-fn">{it.toLowerCase().replace(/[\s/]+/g, "-")}</span>
                    </li>
                  )),
                  ...(si < skills.length - 1 ? [<li key={s.group + "-gap"} data-ln={++ln} aria-hidden>{" "}</li>] : []),
                ])}
              </ol>
            </div>
            <div className="term pane" data-reveal>
              <div className="term-bar">
                <i /><i /><i />
                <span>education.yaml</span>
              </div>
              <div className="yaml">
                {education.map((e) => (
                  <div key={e.degree} className="yaml-item">
                    <p>
                      <span className="t-op">- </span>
                      <span className="t-key">degree</span>: <span className="t-str">{e.degree}</span>
                    </p>
                    <p>
                      {"  "}
                      <span className="t-key">school</span>: {e.school}
                    </p>
                    <p>
                      {"  "}
                      <span className="t-key">when</span>: <span className="t-num">{e.when}</span>
                    </p>
                    <p>
                      {"  "}
                      <span className="t-key">score</span>: <span className="t-hot">{e.grade}</span>
                    </p>
                    <p>
                      {"  "}
                      <span className="t-key">notes</span>: <span className="t-com">{e.note}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Cell>

        <Cell
          n={8}
          id="contact"
          title="Got a pile of documents nobody can search?"
          lede={
            <>
              Write to <a href={`mailto:${profile.email}`}>{profile.email}</a>, or poke around the shell. Try{" "}
              <code>help</code>, <code>neofetch</code> or <code>sudo hire-akhil</code>.
            </>
          }
          code={"%%bash\nzsh --login"}
          className="cell-last"
        >
          <Terminal />
        </Cell>
      </main>

      <p className="end t-dim">
        <span>© {profile.name}</span>
        <a href="#top">↑ back to top</a>
      </p>
    </>
  );
}
