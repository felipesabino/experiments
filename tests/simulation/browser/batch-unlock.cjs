const { chromium } = require(process.env.PLAYWRIGHT || "playwright");
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 900 } }); const errors = [];
p.on("pageerror", e => errors.push(String(e))); p.on("console", m => m.type() === "error" && errors.push(m.text()));
await p.goto(process.argv[2]); await p.waitForFunction(() => document.getElementById("mT").textContent !== "–");
const locked = (inv) => p.evaluate(i => document.querySelector(`details.found[data-inv="${i}"]`).hasAttribute("data-locked"), inv);
const batch = async (model, param, values, seeds, fixed) => {
  await p.click('#tabs button[data-pane="batch"]'); await p.selectOption("#bModel", model); await p.selectOption("#bParam", param);
  await p.fill("#bValues", values); await p.fill("#bSeeds", String(seeds)); if (fixed) await p.fill("#bFixed", fixed);
  await p.click("#bRun"); await p.waitForFunction(() => !document.getElementById("bRun").disabled, null, { timeout: 600000 });
  return p.textContent("#bStatus"); };
const r = {};
const SB = '{"size":16,"vacancy":0.3,"shareA":0.5,"maxSteps":1000}';
r.s1 = await batch("baseline", "threshold", "0.34,0.5", 3, SB);
r.Hsmall_lockedAfterBaseOnly = await locked("H:small");
r.s2 = await batch("example-schelling-1971", "threshold", "0.34,0.5", 3, SB);
r.Hsmall_openAfterBoth = !(await locked("H:small"));
r.s3 = await batch("baseline", "vacancy", "0.02,0.05,0.1,0.2,0.4,0.6", 2, '{"size":50,"shareA":0.5,"threshold":0.3,"maxSteps":1000}');
r.Csweep_open = !(await locked("C:sweep"));
// default batch: reload values/fixed to defaults
await p.reload(); await p.waitForFunction(() => document.getElementById("mT").textContent !== "–");
await p.click('#tabs button[data-pane="batch"]');
const t0 = Date.now(); await p.click("#bRun"); await p.waitForFunction(() => !document.getElementById("bRun").disabled, null, { timeout: 600000 });
r.defaultStatus = await p.textContent("#bStatus"); r.defaultSecs = (Date.now() - t0) / 1000;
r.Asweep_openAfterDefault = !(await locked("A:sweep")); r.Hlarge_lockedAfterBaseOnly = await locked("H:large");
r.s4 = await batch("example-schelling-1971", "threshold", "0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9", 2);
r.Hlarge_openAfterBoth = !(await locked("H:large"));
console.log(JSON.stringify({ ...r, errors }, null, 1)); await b.close(); })();
