# Progress

## Complete & Working

- **Full Web Application Integration**: Merged all interactive ASLSK #3 modules (`Lessons`, `Hex Simulator`, `Practice Lab`, `Reference Tables`, `Rulebook`, `Scenarios`) into the React + Vite + Router site (`#/workspace`).
- **Hex Board & Combat Engine**: Flat-topped 128-hex grid, LOS raycaster, Counter Bank & Deployment Tray, counter flip controls, stack unit picker, and Combat Resolution Modal with `K/#` Casualty Reduction to Half-Squads and Morale Checks.
- **Interactive Counter Lab & Hover Glossary**: Front and broken/malfunction reverse sides inside Lesson 1.2 + underlined hover glossary across lessons and simulator feedback.
- **6-Step Grounded Pipeline (`#/pipeline`)**: All 6 steps (`read`, `retrieve` via BM25, `teach`, `answer`, `verify`, `progress`) implemented and verified with automated tests (`vitest run`).
- **Verification**: Passes `npm run check` (`tsc --noEmit && vitest run`) and `npm run build`.
