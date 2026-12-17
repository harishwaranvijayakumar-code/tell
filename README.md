# Tell

> **Read the utility. Call the round.**

**Tell** is a deterministic opening-round (`0:00–0:25`) utility timing scrubber and 3-line pre-round counter-call cue card built for the **Cloud9 x JetBrains: Sky's The Limit Hackathon 2026** (**Category 1: VALORANT & Game Changers Tactical Scouting**).

Instead of burying coaches and IGLs under 50-slide scouting decks or generic LLM chat dashboards, Tell distils an opponent's predictable opening utility sequence into one dark CAD-style workbench: exact throw-to-bloom timings, computed gap windows, an orbital timing dial, and a freeze-time cue card ready to read—or copy—in under ten seconds.

## Table of Contents
- [Why Tell](#why-tell)
- [Features](#features)
- [Architecture](#architecture)
- [Opening-Round Timing Flow](#opening-round-timing-flow)
- [Live Data Validation Flow](#live-data-validation-flow)
- [Built-In Scouting Dataset](#built-in-scouting-dataset)
- [Quick Start](#quick-start)
- [Project Structure](#project-structure)
- [JetBrains Workflow & Tools](#jetbrains-workflow--tools)
- [Testing](#testing)
- [License](#license)

## Why Tell
Pistol, anti-eco, and opening gun-round habits win halves before mid-round calling even starts. Coaches routinely struggle with two opposite extremes:
- **Spreadsheet / VOD Overload:** Valuable timing windows are trapped inside decks and clips during a short pre-round freeze.
- **Generic AI Wrappers:** Prompting an LLM for generic match advice produces inconsistent, uninspectable callouts with no verifiable timestamps.

Tell keeps every core calculation deterministic—pure JavaScript interval merging, active-event resolution, and strict JSON validation—so every line on the cue card maps straight back to a timestamp on the tactical blueprint and orbital dial.

## Features
- **Interactive CAD Blueprint Workbench:** Original SVG floorplans with toggleable **Vectors** and **Grid** overlays, live utility blooms synced to the `0:00–0:25` round clock, and clickable map pins.
- **3-Line Pre-Round Cue Card:** Outputs **Observed Tell**, **Timing Window**, and **Counter-Call** alongside confidence score, sample size (`n`), pace label, and largest gap window.
- **Playback, Scrubbing & Keyboard Controls:** Play/pause (`Space`), step ±0.5s (`←` / `→`), toggle `1.0×` / `0.5×` speed, jump to any event pin, and copy the formatted 3-line call (`C`).
- **Focus Mode:** Hides page context to turn the browser into a distraction-free freeze-time scouting board.
- **2×2 Blueprint Diagnostics:** Displays Utility Coverage & Gaps, Economy Timing Comparison (Pistol vs. Anti-Eco vs. Full Buy), ordered Event Sequence Spec, and an IGL Freeze-Time preview.
- **Orbital Timing Dial:** Circular 25-second sweep showing committed utility arcs, open exploit tracks, active role, window end, and next tell.
- **Live GRID-Compatible JSON Validator & Import:** Paste custom or GRID-adapted profile JSON (or click **Load Sample** to mount **Icebox** live), validated client-side before mounting.
- **Profile Export:** Download the active scouting profile as clean JSON with one click.

## Architecture

```mermaid
flowchart TD
    subgraph Client["Browser Workbench (src/ui)"]
        UI["index.html + styles.css"]
        APP["app.js Controller"]
        BP["CAD SVG Blueprint"]
        DIAL["Orbital Timing Dial"]
        BENTO["2x2 Diagnostic Bento"]
        CUE["3-Line Cue Card"]
        IMP["JSON Schema Inspector"]
    end

    subgraph Core["Zero-Dependency Core (ES Modules)"]
        DATA["src/data/rounds.js<br/>SCOUTING_PROFILES"]
        ENG["src/engine/analyzer.js<br/>Pure Timing Engine"]
    end

    subgraph Host["Local Preview & Verification"]
        SRV["server.js<br/>127.0.0.1:8080"]
        TEST["tests/analyzer.test.js<br/>node --test (7 tests)"]
    end

    DATA --> APP
    APP --> ENG
    ENG --> APP
    IMP -->|"validateCustomProfile()"| ENG
    APP --> BP
    APP --> DIAL
    APP --> BENTO
    APP --> CUE
    SRV -.->|"serves static ES modules"| UI
    TEST -->|"imports & verifies"| DATA
    TEST -->|"imports & verifies"| ENG
```

## Opening-Round Timing Flow

Below is how the default **Ascent · Attack · Anti-Eco (Round 2)** profile maps onto the `0:00–0:25` opening clock inside `computeGapWindows()`:

```mermaid
flowchart LR
    T0["0:00–0:04<br/>Gap: Pre-Utility Entry<br/>(4.0s)"] --> E1["0:04–0:07<br/>Initiator: Recon / Flash<br/>(A Main)"]
    E1 --> T1["0:07–0:08<br/>Gap: Transition<br/>(1.0s)"]
    T1 --> E2["0:08–0:20<br/>Controller: Smoke Screen<br/>(A Heaven & Gen)"]
    E2 -.->|"overlaps at 0:15"| E3["0:15–0:21<br/>Sentinel: Lurk / Shift<br/>(Catwalk / Market)"]
    E3 --> T2["0:21–0:25<br/>Gap: Post-Utility<br/>(4.0s)"]
```

## Live Data Validation Flow

```mermaid
sequenceDiagram
    actor Coach
    participant UI as "Schema Inspector (app.js)"
    participant Engine as "analyzer.js"
    participant State as "Workbench State"
    participant Views as "Blueprint + Dial + Cue Card"

    Coach->>UI: Click "Load Sample" or paste JSON
    Coach->>UI: Click "Mount Profile"
    UI->>UI: JSON.parse(input)
    alt Invalid JSON syntax
        UI-->>Coach: Show inline parse error
    else Valid JSON object
        UI->>Engine: validateCustomProfile(parsed)
        alt Schema check fails
            Engine-->>UI: { valid: false, errors }
            UI-->>Coach: Display first validation error
        else Schema check passes
            Engine-->>UI: { valid: true, errors: [] }
            UI->>State: Apply fallback blueprint if omitted & upsert profile
            State->>Views: Re-render Map selector, SVG, Dial & Cue Card
            UI-->>Coach: Toast + "Mounted live" status
        end
    end
```

## Built-In Scouting Dataset
The starter library ships **6 original scouting profiles**, **6 maps**, **18 timed utility events**, and **81 sampled rounds** (plus an inline **Icebox** sample inside the Schema Inspector for testing live JSON mounting):

| Map | Side | Economy | Pattern Tag | Confidence | Sample (`n`) | First Tell |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| **Ascent** | Attack | Anti-Eco (Round 2) | Rival Five · A-Main Pattern | 86% | 14 | `0:04` |
| **Haven** | Defense | Pistol (Round 1) | Rival Five · C-Long Rush | 81% | 11 | `0:03` |
| **Lotus** | Attack | Full Buy | Rival Five · A/C Split | 78% | 18 | `0:05` |
| **Split** | Defense | Anti-Eco (Round 2) | Vanguard GC · Mid Trap | 84% | 12 | `0:02.5` |
| **Bind** | Attack | Pistol (Round 1) | Vanguard GC · Hookah Pop | 79% | 10 | `0:03.5` |
| **Sunset** | Defense | Full Buy | Helios Academy · Mid Anchor | 88% | 16 | `0:04` |

> **Note:** Built-in profiles are structured illustrative scouting fixtures designed to match Tell's GRID-compatible schema. Swap in official GRID-derived aggregates via **04 · GRID-Compatible Schema** in the UI without touching engine code.

## Quick Start

### Prerequisites
- **Node.js** 18+ (uses native `node:test` and ES modules—no `npm install` step required).

### Run Locally
```bash
git clone <your-repo-url>
cd tell

# Run the automated unit test suite
npm test

# Start the zero-dependency preview server
npm run serve
```
Open `http://127.0.0.1:8080/` (redirects automatically to `http://127.0.0.1:8080/src/ui/index.html`).

### Keyboard Shortcuts
| Key | Action |
| :--- | :--- |
| `Space` | Play / pause opening round clock (`0:00–0:25`) |
| `←` / `→` | Step clock backward / forward by `0.5s` |
| `C` | Copy formatted 3-line cue card to clipboard |

## Project Structure
```text
tell/
├── LICENSE
├── README.md
├── package.json
├── server.js                  # Zero-dependency local static server
├── index.html                 # Root redirect for static hosting / GitHub Pages
├── .junie/
│   └── guidelines.md          # Engineering rules for JetBrains Junie / Air
├── src/
│   ├── data/
│   │   └── rounds.js          # Built-in scouting profiles & CAD zone blueprints
│   ├── engine/
│   │   └── analyzer.js        # Deterministic timing, gap, breakdown & validation engine
│   └── ui/
│       ├── index.html         # Single-screen workbench layout
│       ├── styles.css         # Obsidian CAD design tokens & responsive grid
│       └── app.js             # Rendering, playback, SVG blueprint, dial & JSON import
└── tests/
    └── analyzer.test.js       # Native Node unit tests (7 tests)
```

## JetBrains Workflow & Tools
Tell is organized for JetBrains IDE development and **AI-Powered Workflow Story** documentation (`.junie/guidelines.md` is committed directly in the repo; commit `.idea/` or `.air/` from your local workspace before final submission):

| Tool | Role in This Build *(update to match your actual workflow)* |
| :--- | :--- |
| **JetBrains WebStorm / PyCharm** | Editing ES modules, inspecting SVG/CSS layout, running `npm test` and previewing locally |
| **JetBrains Junie** | Guided by `.junie/guidelines.md` to enforce zero-dependency engine rules, HTML escaping, and test coverage |
| **JetBrains Air** | Reviewing multi-file agent diffs across `analyzer.js`, `app.js`, and `tests/analyzer.test.js` side-by-side |

> **Submission Reminder:** Before submitting to Devpost, update the table above with the exact JetBrains tools you ran and commit your `.idea` / `.air` metadata if used. Replace `<your-repo-url>` above with your public repository URL and add your live demo + YouTube walkthrough links (under 3 minutes).

## Testing
```bash
npm test
```
Runs `tests/analyzer.test.js` via `node --test`, verifying:
1. Map and side profile filtering.
2. Active utility event resolution by timestamp.
3. 3-line counter-call cue card synthesis.
4. Deterministic gap-window merging and duration calculation on the 25-second clock.
5. Dataset breakdown metrics (6 profiles, 6 maps, 18 events).
6. Clipboard cue formatting (`TELL:`, `WINDOW:`, `CALL:`).
7. Strict custom profile JSON schema validation.

## License
MIT — see [LICENSE](./LICENSE). Original architectural SVG map layouts and neutral scouting fixtures only; not affiliated with or endorsed by Riot Games or Cloud9.