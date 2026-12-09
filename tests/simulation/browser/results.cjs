// Runs the handoff experiments through the real page (batch runner in workers) and saves the exported JSON.
// Usage: PLAYWRIGHT=… node results.cjs <page url> <output dir>
const { chromium } = require(process.env.PLAYWRIGHT || "playwright");
const fs = require("fs");
const EXPERIMENTS = [
  { file: "threshold-sweep-baseline", model: "baseline", param: "threshold", values: "0.1,0.2,0.25,0.3,0.35,0.4,0.5,0.6,0.7,0.75,0.8,0.85,0.9", fixed: { size: 50, vacancy: 0.1, shareA: 0.5, maxSteps: 1000 } },
  { file: "threshold-sweep-schelling1971", model: "example-schelling-1971", param: "threshold", values: "0.1,0.2,0.25,0.3,0.35,0.4,0.5,0.6,0.7,0.75,0.8,0.85,0.9", fixed: { size: 50, vacancy: 0.1, shareA: 0.5, maxSteps: 1000 } },
  { file: "threshold-fine-baseline", model: "baseline", param: "threshold", values: "0.25,0.26,0.27,0.28,0.285,0.286,0.29,0.3", fixed: { size: 50, vacancy: 0.1, shareA: 0.5, maxSteps: 1000 } },
  { file: "vacancy-sweep-theta030", model: "baseline", param: "vacancy", values: "0.02,0.05,0.1,0.2,0.4,0.6", fixed: { size: 50, threshold: 0.3, shareA: 0.5, maxSteps: 1000 } },
  { file: "vacancy-sweep-theta070", model: "baseline", param: "vacancy", values: "0.02,0.05,0.1,0.2,0.4,0.6", fixed: { size: 50, threshold: 0.7, shareA: 0.5, maxSteps: 1000 } },
  { file: "small-board-baseline", model: "baseline", param: "threshold", values: "0.34,0.5", fixed: { size: 16, vacancy: 0.3, shareA: 0.5, maxSteps: 1000 } },
  { file: "small-board-schelling1971", model: "example-schelling-1971", param: "threshold", values: "0.34,0.5", fixed: { size: 16, vacancy: 0.3, shareA: 0.5, maxSteps: 1000 } },
];
(async () => {
  const [url, out] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await (await b.newContext({ acceptDownloads: true })).newPage();
  const errors = []; p.on("pageerror", e => errors.push(String(e)));
  await p.goto(url); await p.waitForFunction(() => document.getElementById("mT").textContent !== "–");
  await p.click('#tabs button[data-pane="batch"]');
  const summary = {};
  for (const e of EXPERIMENTS) {
    await p.selectOption("#bModel", e.model); await p.selectOption("#bParam", e.param);
    await p.fill("#bValues", e.values); await p.fill("#bSeeds", "20"); await p.fill("#bSeed0", "1");
    await p.fill("#bFixed", JSON.stringify(e.fixed)); await p.fill("#bTimeout", "60");
    await p.click("#bRun");
    await p.waitForFunction(() => /runs done/.test(document.getElementById("bStatus").textContent) && !document.getElementById("bRun").disabled, null, { timeout: 600000 });
    const [dl] = await Promise.all([p.waitForEvent("download"), p.click("#bExportJson")]);
    await dl.saveAs(`${out}/${e.file}.json`);
    summary[e.file] = await p.textContent("#bStatus");
  }
  console.log(JSON.stringify({ summary, errors }, null, 1)); await b.close();
})().catch(e => { console.error("FAILED", e.message); process.exit(1); });
