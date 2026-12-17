# Tell

> **Read the utility. Call the round.**

- **Live App:** https://harishwaranvijayakumar-code.github.io/tell/
- **Repository:** https://github.com/harishwaranvijayakumar-code/tell

**Tell** is a deterministic opening-round (`0:00–0:25`) utility timing scrubber and 3-line pre-round counter-call cue card built for the **Cloud9 x JetBrains: Sky's The Limit Hackathon 2026** (**Category 1: VALORANT & Game Changers Tactical Scouting**).

Instead of burying coaches and IGLs under 50-slide scouting decks or generic LLM chat dashboards, Tell distils an opponent's predictable opening utility sequence into one dark CAD-style workbench: exact throw-to-bloom timings, computed gap windows, an orbital timing dial, profile-to-profile timing deltas, and a freeze-time cue card ready to read—or copy—in under ten seconds.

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

Tell keeps every core calculation deterministic—pure JavaScript interval merging, active-event resolution, signed comparison deltas, and strict JSON validation—so every line on the cue card maps straight back to a timestamp on the tactical blueprint and orbital dial.

## Features
- **Interactive CAD Blueprint Workbench:** Original SVG floorplans with toggleable **Vectors** and **Grid** overlays, live utility blooms synced to the `0:00–0:25` round clock, clickable map pins, and an inline SVG favicon for a clean zero-error console.
- **3-Line Pre-Round Cue Card:** Outputs **Observed Tell**, **Timing Window**, and **Counter-Call** alongside confidence score, sample size (`n`), pace label, and largest gap window.
- **Profile Comparison Delta Strip:** Compare the active profile against any other loaded profile directly inside the workbench, showing signed B-minus-A deltas for first tell, total active coverage, and largest gap window.
- **Playback, Scrubbing & Keyboard Controls:** Play/pause (`Space`), step ±0.5s (`←` / `→`), toggle `1.0×` / `0.5×` speed, jump to any event pin, and copy the formatted 3-line call (`C`).
- **Focus Mode:** Hides page context to turn the browser into a distraction-free freeze-time scouting board.
- **2×2 Blueprint Diagnostics:** Displays Utility Coverage & Gaps, Economy Timing Comparison (Pistol vs. Anti-Eco vs. Full Buy), ordered Event Sequence Spec, and an IGL Freeze-Time preview.
- **Orbital Timing Dial:** Circular 25-second sweep showing committed utility arcs, open exploit tracks, active role, window end, and next tell.
- **Live GRID-Compatible JSON Validator & Import:** Paste custom or GRID-adapted profile JSON (or click **Load Sample** to mount **Icebox** live), validated client-side before mounting and refreshing the active comparison.
- **Profile Export:** Download the active scouting profile as clean JSON with one click.

## Architecture

```mermaid
flowchart TD
    subgraph Client["Browser Workbench (src/ui)"]
        UI["index.html + styles.css"]
        APP["app.js Controller"]
        BP["CAD SVG Blueprint"]
        DIAL["Orbital Timing Dial"]
        BENTO["2x2 Diagnostic Bento + Comparison Strip"]
        CUE["3-Line Cue Card"]
        IMP["JSON Schema Inspector"]
    end

    subgraph Core["Zero-Dependency Core (ES Modules)"]
        DATA["src/data/rounds.js<br/>SCOUTING_PROFILES"]
        ENG["src/engine/analyzer.js<br/>Pure Timing & Comparison Engine"]
    end

    subgraph Host["Local Preview & Verification"]
        SRV["server.js<br/>127.0.0.1:8080"]
        TEST["tests/analyzer.test.js<br/>node --test (12 tests)"]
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
    participant Views as "Blueprint + Dial + Comparison + Cue Card"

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
            State->>Views: Re-render Map selector, SVG, Dial, Comparison & Cue Card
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
git clone [https://github.com/harishwaranvijayakumar-code/tell.git](https://github.com/harishwaranvijayakumar-code/tell.git)
cd tell

# Run the automated unit test suite (12 tests)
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
├── .idea/                     # Committed WebStorm project config (local files ignored)
├── .junie/
│   └── guidelines.md          # Engineering rules for JetBrains Air / agents
├── src/
│   ├── data/
│   │   └── rounds.js          # Built-in scouting profiles & CAD zone blueprints
│   ├── engine/
│   │   └── analyzer.js        # Deterministic timing, gap, comparison & validation engine
│   └── ui/
│       ├── index.html         # Single-screen workbench layout + inline favicon
│       ├── styles.css         # Obsidian CAD design tokens & responsive grid
│       └── app.js             # Rendering, playback, SVG blueprint, dial & JSON import
└── tests/
    └── analyzer.test.js       # Native Node unit tests (12 tests)
```

## JetBrains Workflow & Tools
Built and verified inside **JetBrains WebStorm** using **JetBrains Air** (`.junie/guidelines.md` and shareable `.idea/` metadata are committed; machine-specific files such as `workspace.xml` and `shelf/` remain excluded via `.idea/.gitignore`):

| Tool | Role in This Build |
| :--- | :--- |
| **JetBrains WebStorm** | Project workspace, indexing, ES module editing, diff inspection via **Review Code** (`Before Turn` vs. `After Turn`, including flagging the `LF` → `CRLF` shift), Git setup, and local test runs |
| **JetBrains Air (`JetBrains AI` · `GPT-6.1 Terra`)** | Read `.junie/guidelines.md` and implemented `compareProfiles()` (signed B-minus-A deltas), the comparison dropdown/strip in section 02, responsive CSS, inline favicon fix, and expanded unit tests (`12/12` passing) |
| **Chrome DevTools Connect** | Caught the default missing-favicon console error and verified the live comparison strip and Icebox JSON mount with zero console messages after reload |

## Testing
```bash
npm test
```
Runs `tests/analyzer.test.js` via `node --test` (**12 tests passed, 0 failures**), covering:
- Map and side profile filtering, including empty filter results.
- Active utility event resolution by timestamp.
- 3-line counter-call cue card synthesis.
- Deterministic gap-window merging, clipped/overlapping intervals, and duration math on the 25-second clock.
- Dataset breakdown metrics (6 profiles, 6 maps, 18 events).
- Clipboard cue formatting (`TELL:`, `WINDOW:`, `CALL:`).
- Profile comparison math (`compareProfiles()`) with signed B-minus-A deltas, plus equal and missing-event profile edge cases.
- Strict custom profile JSON schema validation, including out-of-range event seconds.

## License
MIT — see [LICENSE](./LICENSE). Original architectural SVG map layouts and neutral scouting fixtures only; not affiliated with or endorsed by Riot Games or Cloud9.