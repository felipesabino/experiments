# Browser checks (local, not in CI)

These scripts drive the real page in headless Chromium with Playwright.

1. Install Playwright once in a scratch folder: `mkdir -p /tmp/pw && cd /tmp/pw && npm i playwright && npx playwright install chromium`.
2. Run a check from the repo root, for example:
   `PLAYWRIGHT=/tmp/pw/node_modules/playwright node tests/simulation/browser/lab.cjs file://$PWD/site/simulation/01-segregation/index.html /tmp`

| Script | Checks |
|---|---|
| `smoke.cjs` | Page opens, Run advances, inspector works, essay setups unlock explanations. |
| `lab.cjs` | Edit and run source, syntax error line, endless-loop timeout, restore keeps variants, 8×20 batch, export, import re-run gives identical grids, cancel, notebook, mobile overflow. |
| `links.cjs` | Catalog ↔ hub ↔ module links over http and from disk. Args: `http://localhost:8000/ file://$PWD/site/`. |
| `unlock.cjs` | "What happened?" blocks stay locked after a manual change and open only at the end of the matching run (H2 only with the 1971 variant). |
| `batch-unlock.cjs` | Sweep summaries (A, C, both History batches) open only after the matching batches, and the default batch finishes with 0 failed runs. |
| `screenshots.cjs` | Takes the PR screenshots. Args: `file://$PWD/site/ <outDir>`. |
| `results.cjs` | Runs the handoff experiments in the page and exports their JSON into the folder given as the second argument (`docs/…/results/`). |

Each script prints JSON with its observations and an `errors` list (console and page errors).
