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
await runToEnd(); r.manualChangeKeepsLocked = await locked("C"); r.introStillLocked = await locked("intro");
// H with baseline -> H opens, H2 stays locked
await p.click('#s-history button[data-setup]'); await p.waitForTimeout(300); await runToEnd();
r.H_open = !(await locked("H")); r.H2_lockedAfterBaseline = await locked("H2");
// H with 1971 variant
await p.click('#tabs button[data-pane="source"]'); await p.selectOption("#variantSel", "example-schelling-1971"); await p.click("#runSource"); await p.waitForTimeout(800);
await p.click('#s-history button[data-setup]'); await p.waitForTimeout(300); await runToEnd();
r.H2_openAfterVariant = !(await locked("H2"));
// variant still loaded: running the A 25% setup must not open A (it describes the baseline)
await p.click('#s-a button[data-setup*="0.25"]'); await p.waitForTimeout(300); await runToEnd();
r.A_lockedWithVariant = await locked("A");
// multiples with non-B params must not open B
await p.click('#tabs button[data-pane="source"]'); await p.click("#restore"); await p.waitForTimeout(800);
await p.click("#multiplesBtn"); await p.waitForTimeout(3000);
r.B_lockedWithOtherParams = await locked("B");
console.log(JSON.stringify({ ...r, errors })); await b.close(); })();
