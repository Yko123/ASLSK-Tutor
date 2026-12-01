# ASLSK #3 Adaptive Rule Tutor & Hex Simulator — Complete Rework Handoff

> **Purpose**: This single self-contained document gives **Gemini Spark Neon** (or any follow-on UI/architecture pass) everything required to understand, preserve, rework, restyle, or refactor the `aslsk-game-tutor` web application in `C:\Users\yusuf\.gemini\antigravity\scratch\aslsk1`.

---

## 1. Project Identity, Stack & Build Commands

* **Repository Path**: `C:\Users\yusuf\.gemini\antigravity\scratch\aslsk1` (Remote: `https://github.com/Yko123/aslsk1`, branch `main`, latest local commit `83cae7b`)
* **Package**: `aslsk-game-tutor` (`v0.2.0`, `"type": "module"`)
* **Runtime & Tooling**:
  * **React**: `19.1.1` / `react-dom`: `19.1.1`
  * **Routing**: `react-router-dom` `7.9.4` (`HashRouter` for static hosting compatibility)
  * **Bundler & Compiler**: `vite` `7.1.9`, `@vitejs/plugin-react` `5.0.4`, `typescript` `5.9.3`
  * **Testing**: `vitest` `3.2.4` (`vitest.config` inside `vite.config.ts`: `include: ["src/**/*.test.ts"]`)
  * **Styling & Icons**: `tailwindcss` `3.4.14`, `postcss` `8.4.47`, `autoprefixer` `10.4.20`, `clsx`, `tailwind-merge`, `lucide-react` `1.16.0`, `canvas-confetti` `1.9.4`
* **Scripts (`package.json`)**:
  * `npm run dev` — Starts Vite dev server (`http://127.0.0.1:5173`)
  * `npm run check` — Runs `tsc --noEmit && vitest run` (currently 0 errors, 11/11 tests passing across 3 test files)
  * `npm run build` — Runs `tsc --noEmit && vite build` (`base: "./"`, outputs to `dist/`)
  * `npm run preview` — Previews production build

### Critical Config Constraints (`tsconfig.json`, `vite.config.ts`)
* `tsconfig.json` uses `"strict": true`, `"allowImportingTsExtensions": true`, `"noUnusedLocals": false`, `"noUnusedParameters": false`, `"jsx": "react-jsx"`.
* **React 19 StrictMode Rule**: `src/main.tsx` wraps `<App />` in `<StrictMode>`. Never use implicit single-expression arrow returns in `useEffect` calling DOM helpers (`useEffect(() => { window.scrollTo(0, 0); }, ...)` instead of `useEffect(() => window.scrollTo(0, 0), ...)`), or React 19 StrictMode will throw `Uncaught TypeError: destroy is not a function` when instrumented `window` helpers return Promises.

---

## 2. Current User Experience & UI Design Direction

### Aesthetic & Theme Tokens
Notice the user's explicit preference from prior revisions:
1. **Single Unified ASL Header**: No multi-header wrappers or external marketing chrome stacked above the app. The root route (`#/`) and `#/workspace` render `AslskTutorApp` directly with one sticky header:
   * Brand badge (`ASL`) + Title (`ASLSK ADAPTIVE RULE TUTOR & SIMULATOR`) + badge (`ASLSK #3 Authoritative Grounding`)
   * 6 Navigation Tabs: `Lessons`, `Hex Simulator`, `Practice Lab`, `Reference Tables`, `Rulebook`, `Scenarios`
   * **Important**: Do **not** include `"Khan Academy"` anywhere in labels or copy, and do **not** re-add a `Rule Pipeline` tab or secondary outer navbar unless explicitly asked.
2. **Color System (`tailwind.config.js` + `src/styles/tokens.css`)**:
   * Tactical dark surfaces (`#121519`, `#171a1d` `wargame-bg`, `#181d24`, `#20252b` `wargame-card`, `#1b1f24` `wargame-panel`, `#333b45` `wargame-border`)
   * Amber primary accent (`#e69500` `wargame-accent`, `--hue: 30` neon amber/emerald accent glow in `tokens.css`)
   * Nationality counter fills: German (`#4c657a`), American (`#717546`), Russian (`#945d3b`), British (`#8f7b57`), French (`#486882`)
   * Terrain hex fills: Open Ground (`#8db277`), Wood Building (`#b48a60`), Stone Building (`#8f949c`), Road (`#b09e7c`), Woods (`#4e7e43`), Grain (`#e2ca69`), Brush (`#779966`), Hill (`#a4986b`)
   * Fonts loaded in `index.html`: `Inter` (`font-sans`), `Oswald` (`font-military`), `JetBrains Mono` (`font-mono`), plus `Unbounded` and `Chivo` in `tokens.css`.

### Known Rework / Refactor Opportunities (Why a Clean Rework Is Valuable)
If you are reworking the UI/architecture in Gemini Spark Neon, focus on these high-leverage improvements:
1. **Monolithic God Component**: `src/AslskTutorApp.tsx` is **1,466 lines** holding state, map builders, action handlers, combat state, and all drill dispatcher buttons (`currentStepIndex === 0..8`). Splitting drill action dispatchers into data-driven configs or dedicated hooks/components will make it dramatically cleaner.
2. **Unused Legacy Files in `src/`**: Because `aslsk1` merged an earlier prototype with the full tutor, several files are no longer routed by `src/App.tsx` (though `src/automation/*.test.ts` imports `project.ts`, `steps.ts`, `runner.ts`, `read-inputs.ts`, and `lib/*`):
   * Unrouted pages/components: `src/pages/Home.tsx`, `src/pages/Tutor.tsx`, `src/pages/Workspace.tsx`, `src/components/Layout.tsx`, `src/components/Nav.tsx`, `src/components/Footer.tsx`, `src/components/OwnerBadge.tsx`, `src/components/PipelineVisual.tsx`, `src/components/Reveal.tsx` (note: `About` and `NotFound` are still routed at `/about` and `*`, and `project.test.ts` + `runner.test.ts` + `steps.test.ts` depend on `src/project.ts`, `src/automation/*`, and `src/lib/*`).
   * Unused CSS (`src/styles/global.css` is 1,141 lines mostly for the old landing/pipeline pages; `src/styles/tutor.css` scopes `.aslsk-tutor-shell`). Any CSS rework can consolidate cleanly onto Tailwind + minimal custom styles while keeping `src/automation/*.test.ts` passing (or updating tests intentionally).
3. **Bundle Size**: Production bundle is `587.79 kB` JS (`166.73 kB` gzip); lazy-loading tabs (`Lessons`, `PracticeLab`, `QRDCViewer`, `RulebookViewer`, `ScenarioBrowser`) via `React.lazy` can drop initial load significantly.
4. **Persistence**: Lesson completion (`completedLessons`) and drill progress (`completedSteps`) in `AslskTutorApp.tsx` currently live in React `useState([])` rather than persisting to `localStorage` (`src/lib/storage.ts` already exists!). Persisting progress across reloads is an easy win.
5. **Narrow-Viewport Responsiveness**: Header tabs and HexBoard side-by-side panels (`lg:grid-cols-12`) can be tightened for tablet/laptop split-pane widths (~790px–1100px).

---

## 3. Complete File Map (`src/` Inventory)

### Entry & Routing
| File | Lines | Responsibility |
| :--- | :--- | :--- |
| `index.html` | 21 | Entry HTML, Google Fonts (`Inter`, `JetBrains Mono`, `Oswald`, `Unbounded`, `Chivo`), `data-theme="neon"` `--hue: 30` |
| `src/main.tsx` | 16 | Mounts `<App />` in `<StrictMode>`, imports `tokens.css`, `tutor.css`, `global.css` |
| `src/App.tsx` | 17 | `HashRouter` routing `/` and `/workspace` -> `<AslskTutorApp />`, `/about` -> `<About />`, `*` -> `<NotFound />` |
| `src/AslskTutorApp.tsx` | 1,466 | Main shell: top tab navigation (`SYLLABUS`, `SIMULATOR`, `PRACTICE`, `QRDC`, `RULEBOOK`, `SCENARIOS`), Phase Tracker HUD, 128-hex board generator, Counter Bank actions, Drill dispatcher bar, Combat Modal integration |

### Core Interactive Components (`src/components/`)
| File | Lines | Responsibility |
| :--- | :--- | :--- |
| `HexBoard.tsx` | 848 | Pan/zoom SVG flat-topped hex mapboard (`16×8`), center white dots, stacking indicator, unit picker menu, Move/Target&Fire/LOS interaction modes, Assault Move / CX / Low Crawl / Leader Bonus toggles, stack-all vs single-unit move |
| `CombatResolutionModal.tsx` | 580 | 5-step modal: (1) FP/PBF/DRM audit, (2) 2d6 Colored+White roll, (3) IFT/CCT lookup, (4) `K/#` Casualty Reduction + `#MC` / `PTC` Defender Morale Check, (5) Mapboard counter placement summary |
| `CounterBankTray.tsx` | 368 | Collapsible palette for deploying MMCs, SMCs, SWs, and Markers onto selected hex + Flip Counter, Delete Counter, Clear Hex controls |
| `CounterView.tsx` | 287 | Authentic visual counter renderer (nationality colors, silhouettes, underlined Assault Fire, smoke superscripts, boxed/unboxed morale, broken red border + inverted side, SW/Gun/Vehicle/Marker variants) |
| `SyllabusLessonView.tsx` | 630 | Lessons reader (`1. Lesson Article`, `2. Interactive Lab`, `3. Comprehension Quiz`), Full Syllabus modal, course progress bar, wraps text in `<GlossaryText />` |
| `InteractiveLessonTools.tsx` | 576 | `TerrainExplorerTool`, `CounterInspectorTool` (interactive Good Order $\leftrightarrow$ Broken/Malfunction flip for US 7-4-7, German 4-6-7, Russian 9-1, German MMG), `RallyCalculatorTool` |
| `GlossaryText.tsx` | 77 | Scans prose via word-boundary regex for 67 terms in `GLOSSARY_TERMS` and wraps matches in dotted-underline hover tooltips with official ASLSK rule citations |
| `PracticeLab.tsx` | 902 | 5 non-handholdy drill suites: Movement Factor Path Calculator, IFT & Morale Resolver, Terminology Quiz, Table Selector, Free-Response Tactical Analyzer |
| `QRDCViewer.tsx` | 371 | Interactive Reference Tables (`IFT` live combat/DRM evaluator, `TEC`, `CCT`, Ordnance `To Hit` & `To Kill`) |
| `RulebookViewer.tsx` | 317 | Searchable ASLSK #3 sections (`RULEBOOK_SECTIONS`) + Rule Bleed Guard comparison panel (`RULE_BLEED_DATABASE`) |
| `ScenarioBrowser.tsx` | 185 | Scenario cards (`S21`, `S20`, `S23`) with historical context, turn/board config, victory conditions, and one-click load into Simulator |
| `PhaseTracker.tsx` | 81 | 8-phase Player Turn sequence bar (`1. RPh` .. `8. CCPh`) + Attacker/Defender indicator + Advance Phase button |
| `DiceRoller.tsx` | 180 | Dedicated 2d6 (Colored Red Die + White Die) tactical roller displaying Snake Eyes, Boxcars, Doubles/Cowering, and hit location hints |
| `TutorFeedbackPanel.tsx` | 163 | Validates player actions in Drill mode, shows confetti on pass, displays citations, tactical breakdown, and rectification steps (wrapped in `<GlossaryText />`) |

### Domain Data, Types & Engine (`src/data/`, `src/types/`, `src/utils/`)
| File | Lines | Responsibility |
| :--- | :--- | :--- |
| `src/types/wargame.ts` | 234 | Core types: `Phase`, `Nationality`, `TerrainType`, `TerrainData`, `MMCCounter`, `SMCCounter`, `SWCounter`, `GunCounter`, `VehicleCounter`, `MarkerCounter`, `HexState`, `ValidationResult`, `DiceRollResult`, `RuleTopic`, `TutorialStep`, `UserAction` |
| `src/types/syllabus.ts` | 59 | `CourseSyllabus`, `Chapter`, `Lesson`, `LessonArticle`, `ContentSection`, `QuizQuestion` |
| `src/utils/los.ts` | 188 | Flat-topped hex geometry (`HEX_RADIUS = 48`), axial hex range (`calculateHexRange`), pixel-segment LOS raycasting (`calculateLOS`), obstacle blocking & hindrance DRM accumulation |
| `src/data/syllabusData.ts` | 1,195 | 2 Chapters (`1.0 Game Components`: 4 lessons `1.1`–`1.4`; `3.0 Sequence of Play`: 9 lessons `3.1`–`3.9`) = 13 total lessons with articles & multi-question quizzes (uses clean Unicode `≤`, no raw LaTeX) |
| `src/data/curriculum.ts` | 1,100 | 9 interactive Hex Simulator drills (`step-1-movement-assault` through `step-9-vehicles-armor-tokill`) with initial board setups and `evaluator(action, hexStates)` rules validators |
| `src/data/qrdc.ts` | 206 | Full 11-column `IFT_DATA` (`1, 2, 4, 6, 8, 12, 16, 20, 24, 30, 36`), `resolveIFT()` with cowering shift, `CLOSE_COMBAT_ODDS` (`<1:8` to `>10:1`), `TERRAIN_DATA` |
| `src/data/rulebook.ts` | 234 | 10 core `RULEBOOK_SECTIONS` (`1.1.1`, `1.2.1`, `3.0`, `3.1`, `3.2.1`, `3.2.2`, `3.3.1`, `3.3.3`, `3.6`, `3.8`, `6.0`, `7.0`) + `RULE_BLEED_DATABASE` |
| `src/data/glossary.ts` | 478 | 67 `GLOSSARY_TERMS` entries (`MMC`, `SMC`, `SW`, `MF`, `MP`, `TEM`, `IFT`, `LOS`, `FFMO`, `FFNAM`, `PBF`, `TPBF`, `ROF`, `CX`, `DM`, `CC`, `CCT`, `VTT`, `ITT`, `ATT`, `TK`, `TH`, `CA`, `AF`, `AFV`, `KIA`, `MC`, `NMC`, `PTC`, `RFP`, `SFF`, `FPF`, `HIP`, `ELR`, `IPC`, etc.) |
| `src/data/scenarios.ts` | 334 | 3 playable scenarios (`s21-clash-at-borisovka`, `s20-joseph-351`, `s23-montys-gamble`) with pre-built hex terrain maps and initial OOB counter stacks |

### Tested Engine Library & Automation Suite (`src/lib/`, `src/automation/`)
Currently tested by `vitest run` (`11/11` passing):
* `src/lib/rules-search.ts` (`retrieveRuleSections`, `extractSectionNumbers`) — BM25F rule search over `RULEBOOK_SECTIONS` + `TERRAIN_DATA`
* `src/lib/bleed-guard.ts` (`FULL_ASL_BLEED_TERMS`, `findRuleBleedTerms`, `verifyGroundedRuling`) — detects full-ASL bleed terms (`bypass`, `sniper`, `concealment`, `kindling`, `human wave`, `banzai`, `bocage`, etc.) and unretrieved citations
* `src/lib/tactical-engine.ts` (`roll2d6`, `teachFromRetrieved`, `evaluateTacticalQuery`) — deterministic MF/TEM/IFT/Rout evaluator
* `src/lib/storage.ts` (`load`, `save`) — safe `localStorage` wrapper
* `src/automation/runner.ts`, `read-inputs.ts`, `steps.ts`, `project.ts`, `*.test.ts` — pipeline runner & Vitest suite

---

## 4. Non-Negotiable Domain Rules & Geometry Invariants

Any UI or code rework **must preserve** these exact ASLSK #3 tactical mechanics and coordinate math:

### A. Flat-Topped Hexagonal Grid Geometry (`src/utils/los.ts` & `src/components/HexBoard.tsx`)
* **Dimensions**: `16` columns (`A`–`P`), `8` rows (`1`–`8`) = `128` hexes.
* **Geometry Constants**:
  * `HEX_RADIUS = 48` (center to vertex)
  * `HEX_WIDTH = 96` (`2 * HEX_RADIUS`)
  * `HEX_HEIGHT = Math.sqrt(3) * 48` (`~83.14px`)
  * `COL_SPACING = 1.5 * 48` (`72px` horizontal step between columns)
  * `ROW_SPACING = HEX_HEIGHT` (`~83.14px` vertical step between rows)
  * **Odd-column vertical stagger**: `y = (rowNum - 1) * ROW_SPACING + (isOddCol ? HEX_HEIGHT / 2 : 0) + HEX_HEIGHT / 2 + 24`, `x = colIdx * COL_SPACING + HEX_RADIUS + 24`.
* **Range Math (`calculateHexRange`)**: Odd-column offset to cube/axial coordinates (`q = c`, `r = row - (c - (c & 1)) / 2`, `s = -q - r`), range = `max(|dq|, |dr|, |ds|)`.
* **LOS Raycasting (`calculateLOS`)**:
  * Adjacent hexes (`range <= 1`) always have clear LOS (`ASLSK #3 §3.2.1`).
  * Draws segment between `getHexPixelCenter(firer)` and `getHexPixelCenter(target)`; checks all intermediate hexes (`0.05 < t < 0.95`, perpendicular distance `<= 38px`).
  * `Woods`, `Stone Building`, and `Wood Building` (`isObstacle: true`) **block** LOS completely (e.g., `G2` to `G4` is blocked by `G3` Woods).
  * `Grain`, `Brush`, and `Orchard` (`hindrance: 1`) add `+1` Hindrance DRM per hex (total `>= +6` blocks LOS).

### B. Authentic ASLSK #3 Mechanics (Zero Rule Bleed)
* **Anti-Bleed Rule Boundaries**:
  * **NO Hexside Bypass**: Infantry/vehicles must enter the hex and pay full terrain MF (`ASLSK #3 §1.1.1`, `§3.3.1`).
  * **NO Snipers (`SAN`)**: Snake eyes / colored die `1` never triggers snipers (`§1.4`, `§3.2.2`).
  * **NO Infantry Concealment (`?`)**: Only Emplaced Guns use HIP (`§6.4`).
  * **NO Small-Arms Critical Hits**: Critical Hits apply only to Ordnance on `TH` rolls (`§6.1`).
* **Movement (`§3.3.1`)**:
  * Good Order Infantry = `4 MF`.
  * Stacked with unbroken Leader from start to end of MPh = `+2 MF` (`6 MF` total; Drill 2 enforces moving the whole stack together to reach `H3` or penalizes splitting).
  * Double Time = `+2 MF`, immediately adds `CX` (`+1` to fire/CC/recovery, `-1` IPC).
  * Assault Movement = 1 hex without spending all MF, negates `-1 FFNAM`.
* **Fire & IFT (`§3.2.2`)**:
  * Columns: `[1, 2, 4, 6, 8, 12, 16, 20, 24, 30, 36]` (round DOWN).
  * `PBF` (adjacent) = `×2 FP`; `Long Range` (`> normal range`, `<= 2× normal range`) = `×0.5 FP`.
  * **Cowering**: Original doubles on IFT without an unbroken leader shifts 1 column left.
  * **`K/#` Results** (`CombatResolutionModal.tsx` + `reduceMMCToHalfSquad` in `AslskTutorApp.tsx`):
    * Full squads suffer immediate **Casualty Reduction** into their matching Half-Squad (`4-4-7` $\to$ `2-4-7`, `7-4-7` $\to$ `3-4-7`, `6-6-6` $\to$ `3-4-6`, `4-6-7` $\to$ `2-4-8`, `5-4-8` $\to$ `2-3-8`, `8-3-8` $\to$ `3-3-8`, `4-4-7 Rus` $\to$ `2-3-7`, `6-2-8` $\to$ `3-2-8`, `British` $\to$ `2-4-8`), then roll `#MC`. Half-squads hit by `K/#` are eliminated.
    * Failed Morale Check flips unit to **Broken** side and places a `DM` marker (`+4` rally DRM). Original `12` (Boxcars) on MC causes Casualty Reduction.
* **Drill Rules in `curriculum.ts`**:
  * Drill 1 (`step-1-movement-assault`): Assault Move `K4` $\to$ `L4` (avoiding `-1 FFNAM`).
  * Drill 2 (`step-2-movement-leader-c-x`): Move combined `4-4-7` + `9-1 Leader` stack `E3` $\to$ `H3` (`6 MF` leader bonus without CX).
  * Drill 3 (`step-3-fire-los-tem`): Fire `G2` at exposed `E2` (`+0 TEM`, clear LOS), avoiding `G4` (blocked by `G3` Woods) and `H3` (`+3 TEM` Stone Building).
  * Drill 4 (`step-4-firegroup-pbf`): Form Fire Group (`N5` + `O6`) targeting `P5` at PBF (`26 FP` -> `24 FP` column).
  * Drill 5 (`step-5-defensive-fire-residual`): Defensive First Fire at moving unit in Open Ground (`-2 DRM` FFMO+FFNAM) placing Residual FP.
  * Drill 6 (`step-6-rout-interdiction-lowcrawl`): Broken squad Low Crawl 1 hex into Woods (`N8`), avoiding Interdiction in Open Ground.
  * Drill 7 (`step-7-close-combat-ambush`): Advance unit into enemy hex (`G5` $\to$ `G6`) and resolve Close Combat (`CCT` / Melee).
  * Drill 8 (`step-8-ordnance-to-hit-rof`): `88mm` Gun on `VTT` vs Sherman (`TH`, Hit Location, `ROF`).
  * Drill 9 (`step-9-vehicles-armor-tokill`): `PzKpfw IVH 75L` vs `T-34/85` on `TK` Table (`TK# - AF`).

---

## 5. Prompt Template / Guardrails for Reworking in Gemini Spark Neon

When asking **Gemini Spark Neon** to redesign or refactor this project, feed it this single file with an instruction such as:
> *"Read `GEMINI_SPARK_NEON_REWORK.md` in `aslsk1`. Refactor/restyle the app while keeping all 6 top-level tabs (`Lessons`, `Hex Simulator`, `Practice Lab`, `Reference Tables`, `Rulebook`, `Scenarios`), the single ASL header layout, the flat-topped hex geometry (`HEX_RADIUS = 48`) and LOS raycaster (`src/utils/los.ts`), the Counter Bank & flip behavior, the `K/#` Casualty Reduction + Morale Check modal flow, the 67-term hover `GlossaryText`, and all ASLSK #3 anti-bleed rules intact. Ensure `npm run check` (`tsc --noEmit && vitest run`) and `npm run build` pass with 0 errors."*
