# Module 01 — The emergence of segregation: spec

Theme brief: [../../THEME.md](../../THEME.md) (§5 Module 01, §17). Decisions: [../../DECISIONS.md](../../DECISIONS.md). Sources: [references.md](references.md).

## 1. Goal

Let the reader investigate one question: can people who accept many different neighbours still produce a segregated city? The page gives a working model at once. It also gives the tools to change the model, run experiments and keep notes.

## 2. Chosen prototype

Prototype v2, "explorable essay" (`prototypes/simulation/v2.html`, local only: `prototypes/` is gitignored). Felipe approved it with no changes on 2026-12-09.
- Short essay sections on the left. The simulation "stage" stays fixed on the right.
- Two changes from the prototype:
  - A section does not reset the run when it scrolls into view. Each section has a "Load this setup" button.
  - The essay copy does not state results before the reader runs the experiment.
- A "Lab" section follows the essay. It contains the assumptions, the model text, the source editor, batch experiments and the notebook. A fixed top link jumps to it.
- On narrow screens, the stage goes on top and the essay goes below it.

## 3. Scientific background (summary of references.md)

- Schelling (1969, 1971) used a line model and a checkerboard model. On the 1971 checkerboard, each agent counted its 8 neighbours. Blanks did not count, and edges did not wrap. An agent wanted at least half of its neighbours to be like itself. A discontented agent moved to the nearest blank square that satisfied it.
- In 1971, a demand of about one third gave slight segregation and one half gave strong segregation. The claim that "a third gives near-total segregation" comes from later implementations with other rules. This difference is itself an investigation topic: rules change outcomes.
- Physics papers (Vinković & Kirman 2006, Gauvin et al. 2009, Rogers & McKane 2011) treat the model like a phase system. They find frozen, segregated and mixed regions that depend on the threshold and the vacancy.
- Caveat for the page: the model shows that some local preferences *can* produce segregation under these assumptions. It does not show that they cause real segregation. Real segregation also involves income, discrimination, institutions and history (Clark & Fossett 2008 is one empirical view).

## 4. Paradigm and alternatives

- **Selected:** an agent-based model on a 2-D grid with discrete time. The question is about local rules and spatial patterns, and agents on a grid show this directly.
- **Alternatives, not built:**
  - The 1-D line model: it is simpler, but it is less like a city.
  - Continuous space (Vinković & Kirman): it is closer to physics, but harder to inspect.
  - A mean-field equation model: it has no space, so it cannot show clusters. This is a candidate for a later "compare paradigms" module.

## 5. Baseline model

| Item | Baseline choice | Type |
|---|---|---|
| Environment | N×N grid, N = 50 by default | simplifying |
| Edges | No wrap. Edge cells have 5 neighbours, corners have 3 (as in Schelling 1971). NetLogo wraps. | theoretically motivated (Schelling) |
| Agents | Two groups, A (blue) and B (orange). One agent per cell at most. | simplifying |
| Initialisation | Exact counts: round(N²·v) empty cells, round(occupied·a) A agents, the rest B. A uniform random shuffle (init stream) places them. | experimental |
| Neighbourhood | Moore, 8 cells. Empty cells do not count. | theoretically motivated (Schelling) |
| Similarity ratio | same / (same + different) among occupied neighbours | definition |
| No occupied neighbours | The agent is satisfied. | arbitrary (documented) |
| Satisfaction | ratio ≥ θ (threshold). One θ for all agents. | experimental variable |
| Relocation | Move to a uniformly random empty cell. The new cell is not checked. | arbitrary (differs from Schelling's "nearest satisfying cell") |
| Schedule | Random sequential. At step t, list the agents that are unsatisfied. Shuffle the list. Each agent checks again at its turn and moves if it is still unsatisfied. | arbitrary (documented) |
| Conflicts | None. Moves are sequential, so two agents never pick the same cell. | consequence of the schedule |
| Time | One step = one pass over the list above. | definition |
| Randomness | One seed gives two streams: `init` (placement) and `dynamics` (order, destinations). Rendering never uses either stream. | software |
| Termination | "Converged" when no agent is unsatisfied after a step. "Stuck" when unsatisfied agents remain but no move occurred. "Not converged" when t reaches maxSteps. | definition |

Example variants that ship as source (Investigation D):
1. **Schelling 1971 relocation:** move to the nearest empty cell that satisfies the agent (Manhattan distance; ties go to a random cell). The agent stays if no such cell exists.
2. **Mixed thresholds:** each agent draws its own θ from a uniform range around the global θ.

## 6. State variables

- Grid: `Int8Array(N*N)`, with 0 = empty, 1 = A, 2 = B.
- Per-agent threshold: none in the baseline (variant 2 adds `Float32Array`).
- Run: t, total moves, moves in the last step, status, and parameter-change log.

## 7. Parameters

| Group | Parameter | Default | Range | Takes effect |
|---|---|---|---|---|
| Behaviour | θ, minimum similar share | 0.30 | 0–1 | now (logged as a mid-run change) |
| Initial conditions | grid size N | 50 | 10–150 | on reset |
| Initial conditions | vacancy v | 0.10 | 0–0.9 | on reset |
| Initial conditions | share of group A | 0.50 | 0.05–0.95 | on reset |
| Initial conditions | seed | 1 | integer | on reset |
| Execution | max steps | 1000 | 1–100000 | now |
| Execution | speed (steps per second) | 10 | 1–240 | now, no effect on results |
| Visual | dim satisfied agents; show t=0 grid; colour by similarity | off | toggle | now, no effect on results |

## 8. Metrics

- **Mean similarity:** the mean ratio over agents with at least one occupied neighbour. For a random grid, the expected value is about a² + (1−a)² weighted by group (this gives 0.5 when a = 0.5).
- **Unsatisfied share:** unsatisfied agents / all agents.
- **Moves:** moves in the last step and the total moves.
- **Mixed-edge share:** the share of occupied neighbour pairs that are A–B. This is an interface measure from the physics papers.
- **Steps to stop and status:** converged, stuck or not converged.
- **Similarity distribution:** a histogram of individual ratios (in the stage, as an option).

## 9. Guided investigations

Each one has: question, background, an optional prediction (a choice of 3, saved to the notebook), a procedure with a "Load this setup" button, metrics to watch, interpretation questions, other explanations to consider, and a challenge. Explanations are behind a "What did others find?" toggle, which opens after the reader runs the setup.
- **A — Preferences and outcome:** sweep θ by hand. Is the change smooth? When does the run stop converging?
- **B — Seeds and randomness:** use the same parameters with 5 seeds. Compare the end grids side by side (small multiples) and their numbers.
- **C — Housing:** compare vacancy 2%, 10% and 40%. Watch speed, final pattern and stuck runs.
- **D — Challenge the rules:** open the source and load variant 1 or 2. Compare with the baseline in a batch.
- **E — First computational experiment:** sweep θ × 20 seeds in the batch runner. Read the dot plots and the convergence rate, not only the means.
- **Rules versus history:** compare our result at θ = 1/3 with Schelling's 1971 "slight" result. Which rule difference could explain it? (This uses variant 1.)

## 10. Visualisation

- **Stage:** a grid canvas; a play, pause, step, +10, reset, new seed and seed field; a speed control; θ; and a link to the rest of the parameters.
- **Live numbers:** similarity, unsatisfied, moves, t, status, model version, and seed.
- **History chart:** similarity and unsatisfied share over t, labelled "single run, model <hash>, seed <n>".
- **Inspector:** click a cell. It shows the group, (x, y), the 3×3 neighbourhood, same/different, the ratio, θ, satisfied or not, and "why": the rule that will apply at the next step.
- **Batch plot:** one dot per run for each parameter value, a median mark, convergence rate, and n. It is labelled "multiple runs, model <hash>". It also has a table of the median, IQR, mean, SD and convergence share.

## 11. Editable source

- The baseline model is one function in `model.js`: `function segregationModel() { … return { id, params, init, step, measure, explain, status }; }`. The editor shows the full file text from `Function.prototype.toString`. Node tests load the same file.
- Workflow:
  1. Edit in CodeMirror.
  2. Select "Run variant". The worker compiles the source and reports syntax or runtime errors with a line number where the browser gives one.
  3. The stage runs the variant and shows its hash.
- Variants: name, description, source, hash and date. They are saved in localStorage. You can fork, rename and delete them, and see the diff against the baseline (line diff). "Restore baseline" never deletes variants, results or notes.
- The sandbox and its limits are in DECISIONS.md. A step that takes more than 2 s, or a batch run that takes more than 10 s, terminates the worker. The page reports a timeout, and the UI stays responsive.

## 12. Batch runner

- **Configuration (JSON shown, editable form):** variant, sweep values for one or two parameters, fixed parameters, seeds (a list or a count from a base seed, shared across all cells), max steps, and metrics.
- **Execution:** a separate worker, no rendering, a progress bar and cancel. Failed or timed-out runs go to their own list.
- **Result record:** id, module `01-segregation`, model hash and variant name, full parameters, seeds, termination rule, metric definitions, runtime per run, errors, user agent, and timestamp. Every run keeps its row.
- **Export:** JSON (config + record + rows) and CSV (rows). Import a JSON config to repeat an experiment.

## 13. Research notebook

- A list of entries (prediction, observation, note). Each entry captures t, seed, parameters, model hash and batch id, if any.
- Saved in localStorage. Export as Markdown.

## 14. Files

| Path | What |
|---|---|
| `site/simulation/index.html` | Theme hub: theme intro, module list, back link `../` |
| `site/simulation/thumb.webp` | Catalog thumbnail (real model output) |
| `site/simulation/lab/` | Shared lab code: `rng.js` (seeded streams, cyrb53), `runtime.js` (worker runtime and watchdog), `vendor/codemirror.js` + `LICENSE` |
| `site/simulation/01-segregation/index.html` | Essay + stage + lab |
| `site/simulation/01-segregation/model.js` | Baseline model (one function) |
| `site/simulation/01-segregation/variants.js` | The two example variants as source text |
| `site/simulation/01-segregation/app.js`, `style.css` | UI |
| `site/experiments.js` | New catalog entry `simulation` |
| `tests/simulation/*.test.mjs` | Node tests (model + runtime) |
| `tests/simulation/browser.mjs` | Playwright check script (local, not in CI) |
| `tools/vendor/codemirror/` | Bundle recipe |
| `.github/workflows/pages.yml` | Add a `node --test tests/` step |

## 15. Known limitations (to state on the page)

- Two groups, one preference dimension, and no prices, income or institutions.
- Moving costs nothing. Agents know every empty cell.
- Results depend on the grid size and edges. A finite grid is not a city.
- The baseline rules differ from Schelling 1971. The page says how.
- The sandbox is not a security boundary against hostile code. Run only code you trust.
- The seed does not guarantee the same random events across variants that consume random numbers in a different order.

## 16. Out of scope

Other modules, a general simulation engine, a full IDE, accounts, sync, AI assistants, servers, WASM, replay and reverse execution.

## 17. Done when

- The page opens from disk and over http, and shows a running model within one click.
- Every row in §5 is visible on the page in the Assumptions table.
- The same seed and parameters give the same grid hash after 200 steps:
  - at speed 1 and at speed 240;
  - after reset;
  - in the batch worker.
- Clicking a cell shows a correct neighbourhood (checked against the model in a test).
- An edited source runs. A syntax error shows a message. `while(true){}` is stopped and the page stays usable. "Restore baseline" keeps the variants.
- A sweep of θ ∈ {0.1, …, 0.8} × 20 seeds completes. It can be cancelled, and it exports JSON with hashes and seeds.
- `node --test tests/` passes, with the invariants in tasks.md. `node tools/check.mjs` exits 0.
- A Playwright run opens the page, runs, inspects, edits, runs a batch, and saves screenshots with no console errors.
