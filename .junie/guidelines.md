# Tell — JetBrains Junie & Air Project Guidelines

These guidelines keep code, data schemas, UI styling, and tests consistent when iterating on **Tell** (*Read the utility. Call the round.*) inside JetBrains IDEs, Junie, or JetBrains Air.

## 1. Project Identity & Scope
- **Category:** Cloud9 x JetBrains: Sky's The Limit Hackathon 2026 — Category 1 (VALORANT / Game Changers).
- **Goal:** Deterministic opening-round (`0:00–0:25`) utility timing scrubber and 3-line pre-round counter-call cue card (`Observed Tell`, `Timing Window`, `Counter-Call`).
- **Core Rule — No AI Slop:** All gap math, active-event resolution, economy comparisons, clipboard formatting, and JSON validation must remain deterministic pure JavaScript. Never add black-box LLM calls or fake confidence numbers to the core analysis path.
- **IP & Asset Compliance:** Use only original CAD-style SVG floorplan geometry and neutral utility/zone descriptors. Do not commit copyrighted Riot Games artwork, sprites, minimaps, or audio.

## 2. Repository Structure & Boundaries
- `server.js` — Zero-dependency local HTTP server (`127.0.0.1:8080`) that redirects `/` to `/src/ui/index.html` and enforces path-traversal protection via `resolveSafe()`.
- `index.html` — Root static redirect to `./src/ui/index.html` for GitHub Pages / static hosts.
- `src/data/rounds.js` — Exports `SCOUTING_PROFILES` (built-in tactical blueprints and timed events).
- `src/engine/analyzer.js` — Pure ES module engine (`OPENING_CLOCK_MAX`, `filterProfiles`, `getActiveEventAtSecond`, `computeGapWindows`, `buildCueCard`, `computeUtilityBreakdown`, `formatClock`, `formatCueForClipboard`, `validateCustomProfile`). Zero DOM references allowed here.
- `src/ui/index.html` — Semantic layout and accessible controls.
- `src/ui/styles.css` — Obsidian matte design tokens, hairline borders, and responsive layout.
- `src/ui/app.js` — Stateful UI rendering, SVG blueprint & orbital dial generation, playback loop, clipboard/export actions, keyboard shortcuts, and custom JSON mounting.
- `tests/analyzer.test.js` — Automated unit tests using native `node:test` and `node:assert/strict`.

## 3. Coding Conventions
- **Zero Runtime Dependencies:** Do not add npm runtime packages unless strictly required. Keep standard ES modules (`"type": "module"` in `package.json`).
- **Pure Engine First:** Put any new timing calculation, aggregation, filter rule, or schema check in `src/engine/analyzer.js` before referencing it from `src/ui/app.js`.
- **HTML & Path Safety:** Always pass user-supplied or profile-sourced strings through `escapeHtml()` before inserting into `innerHTML` or SVG markup. Keep `resolveSafe()` intact in `server.js`.
- **Test Stability:** Existing tests index `SCOUTING_PROFILES[0]` (`ascent-atk-eco`) and `SCOUTING_PROFILES[1]` (`haven-def-pistol`) directly. Append new built-in profiles rather than reordering the first three entries.
- **Relative Imports:** Keep imports relative (`../data/rounds.js`, `../engine/analyzer.js`) so the app runs identically under `node server.js`, JetBrains built-in preview, and GitHub Pages without a bundler.

## 4. Profile JSON Schema Contract
Every scouting profile (built-in or pasted into the Schema Inspector) must satisfy `validateCustomProfile()`:
- Required non-empty strings: `id`, `map`, `side`, `economy`.
- Required non-empty array: `events`, where each item includes:
  - `second`: number between `0` and `25` (`OPENING_CLOCK_MAX`).
  - `agentRole`, `utility`, `zone`: non-empty strings.
  - Recommended optional fields: `utilityType` (`recon` | `smoke` | `flash` | `entry` | `denial` | `lurk`), `windowSec`, `note`, `pos: { x, y }`, `targetPos: { x, y }`, `radius`.
- Required object: `cue` with non-empty `tell`, `window`, and `counterCall` strings.
- Optional object: `blueprint` using `viewBox: "0 0 600 380"`, `zones` (`site` | `choke` | `high` | `lane`), and SVG path strings in `lanes`. When omitted during JSON import, `app.js` applies a minimal fallback two-zone layout.

## 5. UI Design System Rules
- Palette: Obsidian matte background (`#0b0c0e`), panel surfaces (`#0e1014`–`#14171c`), hairline borders (`rgba(255, 255, 255, 0.08)`), electric cobalt accent (`#2f7cf6`).
- Typography: `Inter` for UI prose/headings, `JetBrains Mono` for timestamps, IDs, coordinates, and metrics.
- Controls & Accessibility: Maintain keyboard shortcuts (`Space` play/pause, `ArrowLeft`/`ArrowRight` ±0.5s scrub, `C` copy cue card), ignore shortcuts when focus is inside `input`/`textarea`/`select`, and keep **Focus Mode** functional.
- Utility Colour Coding (`UTILITY_COLORS` in `src/ui/app.js`): `recon` `#38bdf8`, `smoke` `#94a3b8`, `flash` `#f59e0b`, `entry` `#2f7cf6`, `denial` `#fb7185`, `lurk` `#818cf8`, fallback `#34d399`.

## 6. Agent Workflow & Verification Checklist
When making changes with Junie or JetBrains Air:
1. Read `src/engine/analyzer.js` and `tests/analyzer.test.js` before editing timing or schema logic.
2. Make minimal, scoped edits—do not rewrite unrelated UI sections or break CSS variables.
3. Add or update unit tests in `tests/analyzer.test.js` for every behaviour change in `analyzer.js`.
4. Run `npm test` and confirm **0 failures**.
5. Smoke-check `npm run serve` at `http://127.0.0.1:8080/src/ui/index.html` after UI or import changes (verify scrubber playback, SVG pin clicks, Focus Mode, and **Load Sample → Mount Profile**).
6. Never fabricate GRID match data, benchmark numbers, or unverified tool-usage claims in `README.md`.