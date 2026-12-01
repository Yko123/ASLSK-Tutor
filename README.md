# ASLSK Adaptive Rule Tutor & Hex Board Simulator

An interactive web-based training system, flat-topped hex simulator, and zero-rule-bleed verification pipeline for **Advanced Squad Leader Starter Kit #3 (ASLSK #3)** (William & Mary — COLL 100).

## Run & Build

```bash
npm install
npm run dev      # Local dev server at http://127.0.0.1:5173
npm run check    # TypeScript typecheck + Vitest test suite
npm run build    # Production bundle in dist/
```

## Key Features

- **Structured Lessons & Interactive Labs (`#/workspace?tab=SYLLABUS`)**: Chaptered progressive lessons on Terrain Types, Counters (Good Order, Broken Self-Rally, Malfunction reverse sides), Game Markers & Sequence of Play, with hoverable Glossary definitions and quizzes.
- **Interactive Hex Board Simulator (`#/workspace?tab=SIMULATOR`)**: 128-hex flat-topped tactical grid with center-dot Line of Sight (LOS) raycasting, stack inspection, Counter Bank & Deployment Tray, counter flipping, 9 tactical phase drills, and Combat Resolution Modal supporting full IFT/CCT resolution, `K/#` Casualty Reduction to Half-Squads, and follow-up Morale Checks.
- **Practice Lab (`#/workspace?tab=PRACTICE`)**: Interactive Movement Factor calculator, Firepower & IFT resolver, vocabulary checks, table selector drills, and free-response tactical analyzer.
- **Reference Tables (`#/workspace?tab=QRDC`)**: Live Infantry Fire Table (IFT), Terrain Effects Chart (TEC), Close Combat Table (CCT), and Ordnance To Hit / To Kill calculators.
- **Rulebook & Rule Bleed Guard (`#/workspace?tab=RULEBOOK`)**: Searchable ASLSK #3 sections paired with full-ASL bleed detection.
- **Official Scenarios (`#/workspace?tab=SCENARIOS`)**: Pre-loaded setups (S20–S23) ready to deploy onto the mapboard.
- **6-Step Grounded Rule Pipeline (`#/pipeline`)**: Interactive automation runner (`read` -> `retrieve` (BM25) -> `teach` -> `answer` -> `verify` -> `progress`) with zero unbuilt placeholders.

## Project Hygiene

- `.gitignore` excludes `node_modules/`, `dist/`, `.env*`, `private/`, `*.pdf`, `/CLAUDE.md`, and `/proposal/`.
- Runs 100% locally in the browser with no external API calls.
