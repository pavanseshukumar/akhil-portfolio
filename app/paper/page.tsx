import { profile, skills } from "@/app/data";
import CertificateReader from "@/components/CertificateReader";
import { Out } from "@/components/Icons";
import NoteReader from "@/components/NoteReader";
import Climb from "@/components/paper/Climb";
import EmailLink from "@/components/paper/EmailLink";
import Nav from "@/components/paper/Nav";
import ProjectList from "@/components/paper/ProjectList";
import Scene from "@/components/paper/Scene";
import { TurbineAsks, TurbineGraph } from "@/components/paper/Turbine";

const person = {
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
};

// data-scene names what the paper does while that element is on screen; see lib/paper/scenes.ts.
// data-pin marks a tall section whose content stays put while you scroll through it.
export default function Home() {
  const social = Object.entries(profile.links).filter(([, url]) => url);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      <a className="skip" href="#work">Skip to the work</a>
      <Nav />
      <Scene />

      <header className="hero" id="top" data-scene="storm">
        <h1 className="name" data-name><span>Akhil</span> <span>Ram</span></h1>
        <div className="hero-foot">
          <p className="lead">I teach machines to read the documents engineers can’t search.</p>
          <div>
            <a className="tab" href="#work">See what the paper becomes</a>
            <p>Machine learning engineer at L&amp;T Technology Services, Chennai</p>
          </div>
        </div>
      </header>

      <main>
        <section id="work" className="pin pin-minutes" data-pin>
          <div className="hold split">
            <div>
              <h2>Looking up a test report took 20 minutes. Now it takes 2.</h2>
              <p>I built the OCR system at L&amp;T Technology Services that reads Material Test Reports and validates them. Here is one sheet for every minute.</p>
            </div>
            <div className="stage" data-scene="minutes" />
          </div>
        </section>

        <section className="desk" data-scene="land" data-rect=".cert">
          <h2>Read one yourself</h2>
          <p>This certificate is made up; the limits follow EN 10025-2. Change any marked value and it is checked again.</p>
          <CertificateReader />
        </section>

        <section className="connect">
          <div className="connect-text">
            <h2>One question, all the linked facts</h2>
            <p>Facts about a windmill are spread over many documents. I build knowledge graphs that link them, so a specialist can simply ask. Pick a question, or any part. These are textbook parts, not company data.</p>
            <TurbineAsks />
          </div>
          <div className="connect-stage"><div data-scene="turbine"><TurbineGraph /></div></div>
        </section>

        <section className="pin pin-library" data-pin data-scene="library" data-rect=".hold">
          <div className="hold aisle">
            <h2>10 TB of paper, 60% less time searching</h2>
            <p>As a data science intern I extracted a whole knowledge library with Apache Tika and OCR, ran it through an NLP pipeline and indexed it in Elasticsearch with GloVe embeddings. An A/B test measured the time saved.</p>
          </div>
        </section>

        <section className="desk ask" data-scene="pile" data-rect=".note > div:last-child">
          <h2>Ask, and the answer lights up</h2>
          <p>I developed a BERT-based system that summarises an organization’s lessons learned and answers questions about them. This note is made up, and the marker is stronger where a model might expect the answer to start or end.</p>
          <NoteReader />
        </section>

        <section id="path" className="pin pin-path" data-pin>
          <div className="hold split">
            <div>
              <h2>How I got here</h2>
              <Climb />
            </div>
            <div className="stage" data-scene="stairs" />
          </div>
        </section>

        <section id="projects" className="gallery">
          <h2>Seven side projects</h2>
          <div className="show">
            <div className="stage" data-scene="projects" />
            <ProjectList />
          </div>
          <p className="soft small">Each sheet sketches the idea. None of them shows real results.</p>
        </section>

        <section className="tools" data-scene="sea">
          <h2>What I work with</h2>
          <dl>
            {skills.map((s) => (
              <div key={s.group}>
                <dt>{s.group}</dt>
                <dd>{s.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="contact" className="contact" data-scene="planes">
          <h2>Got a pile of documents nobody can search?</h2>
          <div>
            <EmailLink email={profile.email} />
            <p className="contact-links">
              <a href={profile.resume} target="_blank" rel="noopener">Résumé (PDF) <Out /></a>
              {social.map(([name, url]) => (
                <a key={name} href={url} target="_blank" rel="noopener">{name} <Out /></a>
              ))}
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
