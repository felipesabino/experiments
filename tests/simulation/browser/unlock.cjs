const { chromium } = require(process.env.PLAYWRIGHT || "playwright");
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 900 } }); const errors = [];
p.on("pageerror", e => errors.push(String(e))); p.on("console", m => m.type() === "error" && errors.push(m.text()));
await p.goto(process.argv[2]); await p.waitForFunction(() => document.getElementById("mT").textContent !== "–");
const locked = (inv) => p.evaluate(i => document.querySelector(`details.found[data-inv="${i}"]`).hasAttribute("data-locked"), inv);
const runToEnd = async () => { for (let i = 0; i < 40; i++) { if ((await p.textContent("#mStatus")) !== "running") break; await p.click("#step10"); await p.waitForTimeout(120); } };
const r = {};
// manual change: load C setup (θ .3), change θ by hand to 0.5 before running, run to end -> C must stay locked
await p.click('#s-c button[data-setup*="\\"vacancy\\":0.1"]'); await p.waitForTimeout(300);
await p.$eval("#threshold", el => { el.value = 0.5; el.dispatchEvent(new Event("change")); }); await p.waitForTimeout(300);
await runToEnd(); r.manualChangeKeepsLocked = await locked("C:30-10"); r.introStillLocked = await locked("intro");
// fresh: the 1971 variant on the History setup must not open H2 while H is locked
await p.click('#tabs button[data-pane="source"]'); await p.selectOption("#variantSel", "example-schelling-1971"); await p.click("#runSource"); await p.waitForTimeout(800);
await p.click('#s-history button[data-setup]'); await p.waitForTimeout(300); await runToEnd();
r.H2_lockedBeforeH = await locked("H2") && await locked("H");
await p.click('#tabs button[data-pane="source"]'); await p.click("#restore"); await p.waitForTimeout(800);
// H with baseline -> H opens, H2 stays locked
await p.click('#s-history button[data-setup]'); await p.waitForTimeout(300); await runToEnd();
r.H_open = !(await locked("H")); r.H2_lockedAfterBaseline = await locked("H2");
// H with 1971 variant
await p.click('#tabs button[data-pane="source"]'); await p.selectOption("#variantSel", "example-schelling-1971"); await p.click("#runSource"); await p.waitForTimeout(800);
await p.click('#s-history button[data-setup]'); await p.waitForTimeout(300); await runToEnd();
r.H2_openAfterVariant = !(await locked("H2"));
// variant still loaded: running the A 25% setup must not open A (it describes the baseline)
await p.click('#s-a button[data-setup*="0.25"]'); await p.waitForTimeout(300); await runToEnd();
r.A_lockedWithVariant = await locked("A:25");
// multiples with non-B params must not open B
await p.click('#tabs button[data-pane="source"]'); await p.click("#restore"); await p.waitForTimeout(800);
await p.click("#multiplesBtn"); await p.waitForTimeout(3000);
r.B_lockedWithOtherParams = await locked("B");
// per-setup blocks: the A 20% run opens A, not A:85; the C 30%/10% run opens C, not its sub-blocks
await p.click('#s-a button[data-setup*="0.2,"]'); await p.waitForTimeout(300); await runToEnd();
r.A_open = !(await locked("A:20")) && await locked("A:25") && await locked("A:sweep"); r.A85_locked = await locked("A:85"); r.Afine_locked = await locked("A:fine");
await p.click('#s-c button[data-setup*="\\"vacancy\\":0.1"]'); await p.waitForTimeout(300); await runToEnd();
r.C_open = !(await locked("C:30-10")) && await locked("C:sweep"); r.C702_locked = await locked("C:70-2"); r.C302_locked = await locked("C:30-2");
// a baseline batch sweep of θ across the 2/8..2/7 band opens A:fine
await p.click('#tabs button[data-pane="batch"]'); await p.selectOption("#bParam", "threshold"); await p.fill("#bValues", "0.25,0.26,0.28,0.29"); await p.fill("#bSeeds", "2");
await p.click("#bRun"); await p.waitForFunction(() => !document.getElementById("bRun").disabled, null, { timeout: 30000 });
r.Afine_openAfterBatch = !(await locked("A:fine")); r.Asweep_lockedAfterFine = await locked("A:sweep"); r.Hsmall_locked = await locked("H:small");
console.log(JSON.stringify({ ...r, errors })); await b.close(); })();
