# Module 01 — handoff

Date: 2026-12-09. Status: all 10 tasks passed independent validation (see `tasks.md`). Module 02 is not started; it needs your approval.

## 1. What was built

- **Theme hub:** `site/simulation/index.html`. Catalog entry `simulation`, thumbnail from real model output.
- **Module page:** `site/simulation/01-segregation/index.html`. It is an explorable essay, with the simulation fixed on the right, and a Lab section below it.
- **Essay:**
  - intro and "Observe";
  - investigations A (preferences), B (seeds, with 6 seeds side by side), C (vacancy), D (challenge the rules) and E (first experiment);
  - "Rules versus history".
  - Predictions are optional and save to the notebook.
  - Explanations stay locked until the matching setup runs to its end with unchanged parameters. The 1971-rule result in "Rules versus history" opens only after the 1971 variant has run that setup. Each button has its own result block. Sweep summaries open only when a finished batch with the same model, fixed parameters and swept values has run.
- **Lab tabs:** Assumptions (with kind tags and limits), Model (rules and metric formulas), Source & variants (CodeMirror editor), Batch experiments, Notebook, References.
- **Shared lab code:** `site/simulation/lab/` holds the seeded streams, the worker runtime with its watchdog, and the CodeMirror bundle.

## 2. How to open it

- From disk: open `site/simulation/01-segregation/index.html`.
- Local server: `python3 -m http.server -d site 8000`, then open http://localhost:8000/simulation/.
- After merge: https://experiments.sabino.me/simulation/

## 3. Baseline model (full table in the page and in `spec.md` §5)

- 50×50 grid with no wrap. Two groups. 10% of homes are empty, placed in exact counts.
- Moore neighbourhood. Empty homes do not count.
- A household is satisfied when similar / occupied ≥ θ. A household with no neighbours is satisfied.
- Unsatisfied households move to a uniformly random empty home. The new home is not checked.
- Random sequential order. Each household moves at most once per step.
- Stop states: settled (nobody unsatisfied), stuck (nobody can move), or max steps.
- **Difference from Schelling 1971:** he moved households to the *nearest satisfying* square. The page says this, and it ships that rule as an example variant.

## 4. Scientific concepts introduced

Emergence (micro rules → macro pattern), equilibrium and non-convergence, regime changes, discretisation artifacts, seeds and reproducibility, distributions versus single runs, model variants and ablation, verification versus validation, and equifinality (the limits section).

## 5. Try these first

1. Run the intro setup (θ 30%). Click households near a border.
2. In investigation A, load θ 25%, then θ 30%. Then load θ 75%, then θ 85%.
3. In Lab → Batch, run the default sweep. Switch the metric to "steps to end".
4. In Lab → Source, load "Example: Schelling 1971 relocation". Run the same sweep and compare.

## 6. Observed results (from `results/*.json`; summary in `results/summary.md`)

All numbers below are model output from 7 result files: 20 seeds each, run in the page's batch runner, baseline hash `1ec6f2e4` unless marked.

- **Similarity rises with θ, with jumps:**
  - Median final similarity is 0.572 at θ 0.20 and 0.583 at θ 0.25.
  - It jumps to 0.753 at θ 0.30, then 0.872 at θ 0.50 and 0.973 at θ 0.60.
  - **Discretisation, observed** (`threshold-fine-baseline.json`): the median is 0.583 at θ 0.25, 0.691 at every θ from 0.26 to 0.285, and 0.753 from 0.286 to 0.30. Each run gives the identical result inside each band. The outcome changes only where θ crosses a neighbour fraction (2/8, 2/7 ≈ 0.2857). So the change happens in steps at these fractions, an effect of whole-number neighbour counts. The fine sweep does not show how much of the size of the change this explains. Investigation A reveals this only after the reader runs it.
- **Collapse of settling at high θ:**
  - From θ 0.60 to 0.80, all 20 runs settle at 0.97–1.00.
  - At θ 0.85 and 0.90, 0 of 20 runs settle in 1000 steps. Those cities stay mixed (median 0.570 and 0.509).
  - So similarity at the end of the run rises with θ up to 0.80. At 0.85 and 0.90 it falls back near a random mix at the 1000-step cutoff, because no run settles.
- **Vacancy:**
  - At θ 0.30, the vacancy changes the final similarity little (medians 0.736–0.794 from 2% to 60% empty).
  - At 2% empty, 5 of 20 runs do not settle.
  - At θ 0.70, 2% empty never settles (0/20). 5% empty settles 17 of 20 times (median 491 steps among the settled runs; 498 if the 3 runs stopped at 1000 are included). 40% empty settles every time (median 29 steps).
- **Schelling 1971 relocation variant (`0ac67b6a`):**
  - It gives less similarity than the baseline at every θ ≤ 0.60: 0.703 against 0.753 at θ 0.30, and 0.828 against 0.872 at θ 0.50.
  - From θ 0.70 up, it is stuck after 2 steps in all 20 runs, near a random mix (medians 0.501–0.542 across θ 0.70–0.90; single runs 0.491–0.557).
  - On a 16×16 board with 30% empty at θ 0.34, it gives 0.717 against 0.813 for the baseline.
- **Performance** (`runtimeMs` in the files): the 260-run 50×50 baseline sweep takes 19.5 s, and 17.3 s of that is the 40 runs that hit 1000 steps. The same sweep on the 1971 variant takes 3.9 s.

**Theory, not tested here:**
- Gauvin et al. (2009) describe frozen, segregated, mixed and diluted regimes in (tolerance, vacancy) space. The variant's "stuck" region at high θ looks like their frozen regime.
- Their tolerance T is the share of unlike neighbours a household accepts, so high θ here means low T. I did not map the baseline's non-settling region (θ ≥ 0.85) onto their diagram, because the relocation rules differ: their agents move only to satisfying vacancies.
- I did not compare numbers with their phase diagram, and their exact rules differ.

## 7. Verification

- `node --test 'tests/**/*.test.mjs'`: 28 tests pass. They cover:
  - conservation and the vacancy count;
  - determinism;
  - θ=0 (nobody moves) and zero vacancy (stuck);
  - at most one move per agent per step;
  - hand-computed metrics on small grids;
  - status rules;
  - no use of the init stream after init;
  - 1×40 steps = 40×1 steps;
  - inspection does not change a run;
  - batch end state = interactive end state;
  - error line numbers;
  - statistical checks over 20 seeds;
  - both variants (apply, run, conserve, reproduce, mechanism-specific checks).
- CI now runs these tests before deploy.
- Browser checks (`tests/simulation/browser/`, Playwright Chromium):
  - It opens from `file://` and over http.
  - Run, inspector, setups and unlocks work.
  - An edited source runs with a new hash.
  - A syntax error is reported at the correct line (65).
  - `while(true){}` is stopped after 2.0 s, and the page stays usable.
  - Restore keeps variants after reload.
  - The 8×20 batch, JSON export, import and re-run give identical grid hashes for all 160 runs.
  - Cancel works. The notebook works. There is no horizontal overflow at 390 px.
  - Links work: catalog ↔ hub ↔ module.
  - The console shows no errors.
- Verification is not validation. Nothing here shows that the model describes real cities.

## 8. Architecture decisions (details in `../../DECISIONS.md`)

- Plain classic scripts with no build. The blob worker has a watchdog, and the model is one function whose source text the editor shows.
- `file://` rules out ES modules and file workers (I checked this).
- The model version is a cyrb53 hash of the exact source.
- Every exported result embeds the full model source. A result therefore stays reproducible after the variant is edited or deleted.
- There is no shared engine. `lab/` has only an RNG, the worker runtime and the editor bundle.

## 9. Deviations from the brief and spec

- Stage 7 used 5 validator agents, each for 2 related tasks, not 1 agent per task. No validator checked code it wrote. Task 6 (the essay) needed 6 review rounds plus a narrow re-check before it passed; the fixes moved every result into a block that opens only for its own setup or batch.

- The prototype layout became v2 (essay), as you chose. The Lab is a section below the essay, not side panels.
- Example variants are text patches over the baseline, not separate files. The diff then shows only the changed mechanism.
- Spec §11 named the watchdog limits "2 s per call, 10 s per batch run". The batch limit can be set in the form.
- I did not implement per-variant "comparison of experiments across variants" as one combined chart. You compare by running the same batch on each model. The history list keeps the last 8 experiments.
- The catalog page links to `./slug/`. From `file://`, Chrome shows a folder listing for that link. This affects every experiment, not only this module. My new links use `index.html` explicitly.

## 10. Known limits and open issues

- The sandbox is not a security boundary. A variant can still use a lot of memory before the watchdog acts.
- Live θ changes during a run are logged, but a run with them cannot be reproduced from (seed, params) alone. The run log says so.
- The batch runner sweeps one parameter. Two-parameter (factorial) sweeps are not built.
- CodeMirror was tested in Chromium only.
- The inspector says an unsatisfied household "next step it moves". It checks again at its turn first. The text is in `model.js`, and an edit changes the baseline hash that every result file records, so it stays for now.
- The essay "observed" numbers are fixed text. They come from the result files above, and they become stale if the baseline changes.

## 11. Possible improvements

- Two-parameter sweep heatmap (θ × vacancy) to compare with the Gauvin phase diagram.
- A replay of a single run, and checkpoints.
- Comparison of two models in one chart.
- A neighbourhood-size parameter, to test the discretisation explanation directly.

## 12. Questions for the next module

- Did the essay-plus-lab layout work for you, or do you want the workstation layout for module 02?
- Which tools did you use: editor, batch, notebook? This decides what moves into shared `lab/` code.
- Module 02 (inequality) is agent-based again. Would you prefer a module that adds a new paradigm (equations or networks) next?
