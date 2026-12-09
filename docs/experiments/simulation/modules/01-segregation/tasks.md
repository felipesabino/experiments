# Module 01 — tasks

Status values: `todo`, `claimed` (the implementer finished), `done` (an independent validator passed it), `fail`.
Spec: [spec.md](spec.md). Browser checks use Playwright (`/tmp/pw`, chromium headless) through `tests/simulation/browser.mjs`.

| # | Task | Done check | Level | Status |
|---|---|---|---|---|
| 1 | Write `lab/rng.js` (seeded streams, cyrb53) and `01-segregation/model.js` exactly as in spec §5–§8. | `node --test tests/simulation/model.test.mjs` passes. The test covers conservation, vacancy constant, determinism, θ=0 no moves, no vacancy no moves, metric values on hand-made 4×4 grids, and status rules. | high | claimed |
| 2 | Write the statistical tests: random-grid similarity ≈ expected; θ=0.3 and θ=0.5 raise similarity over 20 seeds; chunked stepping equals single stepping. | The tests pass with tolerances from the seed spread, not from one seed. | medium | claimed |
| 3 | Write `lab/runtime.js`: blob worker with model source, hidden network APIs, a message protocol (init, step n, inspect, batch), and a watchdog. | Node test for the protocol logic. In the browser: `while(true){}` is stopped within 3 s and the next run works. | high | claimed |
| 4 | Bundle CodeMirror 6 as an IIFE with the recipe in `tools/vendor/codemirror/`. | `window.CM` exists on a `file://` test page. The file is under 600 KB. The licence file is present. | low | claimed |
| 5 | Build `01-segregation/index.html`, `app.js`, `style.css`: essay, sticky stage, controls, live numbers, history chart, inspector, "Load this setup" buttons, mobile layout. | Playwright: the page opens from `file://`, Run advances t, click shows the inspector, no console errors, screenshots at desktop and mobile sizes. | medium | claimed |
| 6 | Write the essay and investigations A–E plus "rules versus history". Include predictions, hidden explanations, assumptions table and limitations. Cite only `references.md`. | A reviewer checks every factual claim against references.md and checks that no section states a result before the run. | high | claimed |
| 7 | Build the source editor and variants: run a variant, errors with line, restore, fork, diff, two example variants. | Playwright: edit θ rule → different hash and outcome; syntax error is reported; restore keeps saved variants after reload. | medium | claimed |
| 8 | Build the batch runner, the result plot and table, export/import, and the notebook with Markdown export. | Playwright: an 8×20 sweep completes and cancel works. The exported JSON has a hash, seeds and all rows. A re-run from the imported config gives identical rows. | medium | claimed |
| 9 | Add the hub page, thumbnail (from real output), catalog entry, CI test step, and remove the prototype back-link paths. | `node tools/check.mjs` exits 0. Links work from disk and over http: hub ↔ module ↔ catalog. | low | claimed |
| 10 | Write the handoff (`handoff.md`): observed results from real batch runs, separate from theory. | Every number in the handoff comes from an exported result file in the repo. | medium | claimed |
