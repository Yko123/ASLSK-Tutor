import { Link } from "react-router-dom";

import PipelineVisual from "../components/PipelineVisual.tsx";
import Reveal from "../components/Reveal.tsx";
import { project } from "../project.ts";

const modules = [
  {
    number: "01",
    title: "Guided Lessons & Labs",
    text: "Progressive chaptered lessons (Terrain, Front/Broken Counters, Dice & States, Sequence of Play) with interactive labs, hover definitions, and comprehension quizzes.",
    to: "/workspace?tab=SYLLABUS"
  },
  {
    number: "02",
    title: "Hex Board Simulator",
    text: "128-hex flat-topped mapboard with center-dot LOS raycasting, stack selection, Counter Bank deployment tray, counter flipping, and step-by-step IFT/CCT resolution.",
    to: "/workspace?tab=SIMULATOR"
  },
  {
    number: "03",
    title: "Practice Lab",
    text: "Focused drills for Movement Factor terrain math, Firepower & Morale Check resolution, vocabulary mastery, table selection, and tactical free-response feedback.",
    to: "/workspace?tab=PRACTICE"
  },
  {
    number: "04",
    title: "Reference Tables (QRDC)",
    text: "Interactive Infantry Fire Table (IFT), Terrain Effects Chart (TEC), Close Combat Table (CCT), and Ordnance To Hit / To Kill calculators.",
    to: "/workspace?tab=QRDC"
  },
  {
    number: "05",
    title: "Rulebook & Bleed Guard",
    text: "Searchable ASLSK #3 rules database paired with the Anti-Rule-Bleed Guard rejecting full-ASL mechanics like Bypass, Snipers, and Infantry Concealment.",
    to: "/workspace?tab=RULEBOOK"
  },
  {
    number: "06",
    title: "Official Scenarios (S20–S23)",
    text: "Pre-configured historical setups ready to load straight onto the Hex Simulator mapboard with turn, weather, and victory conditions.",
    to: "/workspace?tab=SCENARIOS"
  }
];

export default function Home() {
  return (
    <>
      <section className="hero container">
        <div className="hero-copy">
          <p className="eyebrow rise">ASLSK #3 · Grounded Tactical Tutor</p>
          <h1 className="hero-title rise">{project.name}</h1>
          <p className="hero-tagline rise">{project.tagline}</p>
          <p className="hero-summary rise">{project.summary}</p>
          <div className="hero-actions rise">
            <Link to="/workspace?tab=SIMULATOR" className="btn btn-primary">
              Launch Hex Simulator <span aria-hidden="true">→</span>
            </Link>
            <Link to="/workspace?tab=SYLLABUS" className="btn btn-ghost">
              Start Lessons
            </Link>
            <Link to="/pipeline" className="btn btn-ghost">
              Run Rule Pipeline
            </Link>
          </div>
        </div>
        <div className="hero-visual rise">
          <PipelineVisual />
        </div>
      </section>

      <section className="section container">
        <Reveal>
          <p className="eyebrow">Why standard AI struggles</p>
          <h2 className="section-title">{project.problem.headline}</h2>
        </Reveal>
        <div className="feature-grid">
          {project.problem.points.map((point, index) => (
            <Reveal as="article" key={index} delay={index * 90} className="card feature">
              <span className="feature-num">{String(index + 1).padStart(2, "0")}</span>
              <p>{point}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="modules" className="section container">
        <Reveal>
          <p className="eyebrow">Inside the workspace</p>
          <h2 className="section-title">Six interactive modules, built for Starter Kit #3.</h2>
          <p className="lede">
            Jump directly into any module below or inspect the 6-step deterministic rule verification pipeline.
          </p>
        </Reveal>
        <div className="feature-grid">
          {modules.map((mod, index) => (
            <Reveal as="article" key={mod.number} delay={index * 60} className="card feature">
              <span className="feature-num">{mod.number}</span>
              <h3>{mod.title}</h3>
              <p>{mod.text}</p>
              <div style={{ marginTop: "14px" }}>
                <Link to={mod.to} className="btn btn-ghost btn-small">
                  Open {mod.title.split(" ")[0]} →
                </Link>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section container">
        <Reveal className="cta-band">
          <div>
            <h2>Ready to command the hex grid?</h2>
            <p>Explore guided lessons, deploy units onto the mapboard, and test the grounded rule verifier.</p>
          </div>
          <Link to="/workspace?tab=SYLLABUS" className="btn btn-primary">
            Open Tutor Workspace <span aria-hidden="true">→</span>
          </Link>
        </Reveal>
      </section>
    </>
  );
}
