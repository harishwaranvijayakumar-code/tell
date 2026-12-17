# Best AI-Powered Workflow Story — Building *Tell* in WebStorm & JetBrains Air

I built **Tell** for Category 1 (VALORANT / Game Changers) with one strict constraint: **zero generic AI fluff**. Every timing calculation, gap window, and cue card had to stay deterministic, pure JavaScript—so I used **JetBrains WebStorm 2026.3**, **JetBrains Air** (`JetBrains AI` · `GPT-6.1 Terra`), and **Chrome DevTools Connect** with strict guardrails instead of letting an agent rewrite the whole app.

## 1. Grounding the Agent First (`.junie/guidelines.md`)
Before starting an Air session, I committed `.junie/guidelines.md` specifying:
- Zero runtime npm dependencies and strict ES module boundaries (`analyzer.js` stays 100% DOM-free).
- Required HTML escaping (`escapeHtml()`) on all user/profile strings and `resolveSafe()` in `server.js`.
- Fixed ordering on the first three built-in profiles so existing unit tests stay deterministic.
- Exact JSON schema rules for `validateCustomProfile()` and the obsidian CAD colour palette.

## 2. Scoped Multi-File Feature Pass in JetBrains Air
In one scoped prompt inside WebStorm's bundled **Air** tab, `GPT-6.1 Terra` read `.junie/guidelines.md`, `analyzer.js`, `app.js`, and `analyzer.test.js`, then shipped **5 targeted file updates (+234 lines)**:
- `src/engine/analyzer.js` (+27): pure `compareProfiles(profileA, profileB)` returning signed B-minus-A deltas for first tell, total active coverage, and largest gap window.
- `src/ui/app.js` (+67), `src/ui/index.html` (+13), `src/ui/styles.css` (+68): a compact **Compare Profile** dropdown and escaped delta strip inside section 02, plus an inline SVG favicon.
- `tests/analyzer.test.js` (+59): expanded the suite from **7 to 12 passing tests**, covering comparisons, clipped/overlapping intervals, equal and missing-event profiles, empty filters, and out-of-range event seconds.

## 3. What Caught Real Issues (Human + IDE Review)
- **Hidden console error caught live:** Using **Chrome DevTools Connect**, the agent caught a lone console error caused by the browser requesting a missing favicon—not by the comparison code—and added a tiny inline SVG icon to eliminate it cleanly.
- **Diff review caught an `LF` → `CRLF` shift:** Inspecting `1/5 files` inside WebStorm's **Review Code** (`Before Turn` vs. `After Turn`) showed the agent had switched `analyzer.js` line endings from `LF` to `CRLF`—easy to spot side-by-side before committing.
- **Knowing when to take the wheel back:** Repeated shell-approval prompts (`chrome-devtools.cmd evaluate`) slowed down the last three UI checks (playback, SVG pin-click, and Focus Mode). Cancelling the remaining automated evaluations and running those three checks directly in Chrome took less than 30 seconds and kept manual control intact.

## 4. Takeaways
- **A short guidelines file pays off immediately:** Naming exact helpers (`escapeHtml`, `computeGapWindows`), boundaries, and test expectations kept every edit minimal and idiomatic.
- **Exact model/tool transparency matters:** Always log what actually ran in the session—here WebStorm 2026.3, JetBrains Air (`JetBrains AI` · `GPT-6.1 Terra`), and Chrome DevTools Connect—rather than vague boilerplate.
- **Split verification smartly:** Let the agent run unit tests and one fast console/mount pass, then handle visual interaction checks yourself to avoid approval fatigue.