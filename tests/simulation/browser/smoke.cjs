// Smoke test of the module page: opens it, runs, inspects, edits, runs a small batch.
const { chromium } = require(process.env.PLAYWRIGHT || "playwright");
(async () => {
  const url = process.argv[2], shots = process.argv[3] || "/tmp";
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  const errors = []; p.on("console", m => m.type() === "error" && errors.push(m.text())); p.on("pageerror", e => errors.push(String(e)));
  await p.goto(url); await p.waitForFunction(() => document.getElementById("mT").textContent !== "–", null, { timeout: 10000 });
  const r = {};
  r.t0 = await p.textContent("#mT");
  await p.click("#play"); await p.waitForTimeout(2500);
  r.tAfterRun = await p.textContent("#mT"); r.status = await p.textContent("#mStatus"); r.sim = await p.textContent("#mSim");
  const box = await p.locator("#grid").boundingBox(); await p.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.5); await p.waitForTimeout(300);
  r.inspector = (await p.textContent("#why")).slice(0, 160);
  await p.screenshot({ path: shots + "/desktop.png" });
  await p.click('#s-a button[data-setup*="0.85"]'); await p.waitForTimeout(300); r.afterSetup = await p.textContent("#runlog");
  await p.click("#step10"); await p.waitForTimeout(500);
  r.lockedWhileRunning = await p.evaluate(() => document.querySelector('details.found[data-inv="A:85"]').hasAttribute("data-locked"));
  await p.click('#s-a button[data-setup*="0.25"]'); await p.waitForTimeout(300);
  for (let i = 0; i < 5; i++) { await p.click("#step10"); await p.waitForTimeout(200); }
  r.unlockedAtEnd = await p.evaluate(() => !document.querySelector('details.found[data-inv="A:25"]').hasAttribute("data-locked"));
  r.log = await p.textContent("#runlog");
  await b.close(); console.log(JSON.stringify({ ...r, errors }, null, 1));
})();
