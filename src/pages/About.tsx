import Reveal from "../components/Reveal.tsx";
import { project } from "../project.ts";

export default function About() {
  return (
    <section className="section container narrow">
      <p className="eyebrow rise">About</p>
      <h1 className="page-title rise" style={{ animationDelay: "80ms" }}>
        {project.name}
      </h1>
      <p className="lede rise" style={{ animationDelay: "160ms" }}>
        {project.summary}
      </p>

      <Reveal className="about-block">
        <h2>Core Architecture & Pedagogical Design</h2>
        <ul className="bullets">
          <li>
            <strong>Flat-Topped Hexagonal Mapboard & LOS Engine:</strong> Renders a 128-hex (16×8) flat-topped tactical grid with center white dots and performs real-time Bresenham/parametric segment raycasting for obstacle detection (Woods, Buildings) and hindrance accumulation (Grain, Orchard, Brush).
          </li>
          <li>
            <strong>Counter Bank & Authentic Broken Anatomy:</strong> Deploy Multi-Man Counters (MMCs), Leaders (SMCs), Support Weapons, and informational markers directly onto hexes, flip units to reveal broken morale boxes and malfunction repair numbers, and resolve K/# casualty reduction into Half-Squads with follow-up Morale Checks.
          </li>
          <li>
            <strong>Hover Glossary Integration:</strong> Ambiguous wargaming abbreviations (MMC, SMC, TEM, IFT, FFMO, FFNAM, PBF, CX, DM, LOS, ROF) are automatically underlined and explained via instant hover popovers across Lessons and Simulator feedback.
          </li>
          <li>
            <strong>Anti-Rule-Bleed Pipeline:</strong> A 6-step deterministic verifier retrieves authoritative ASLSK #3 sections via BM25, evaluates MF and IFT math in code, verifies all citations against retrieved sources, and blocks full-ASL concepts (Hexside Bypass, Snipers/SAN, Infantry Concealment).
          </li>
        </ul>
      </Reveal>

      <Reveal className="about-block">
        <h2>Where the data comes from</h2>
        <p>{project.dataSource}</p>
      </Reveal>

      <Reveal className="about-block">
        <h2>Explicitly out of scope (Anti-Bleed Guardrails)</h2>
        <ul className="bullets">
          {project.outOfScope.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Reveal>

      <Reveal className="about-block">
        <h2>Privacy</h2>
        <p>
          Everything runs locally in your browser. Lesson progress, pipeline inputs, and board state are stored only in local browser memory/storage and are never sent to external servers.
        </p>
      </Reveal>
    </section>
  );
}
