// Takes PR screenshots of Simulation Module 01. Args: siteRootFileUrl outDir
const { chromium } = require(process.env.PLAYWRIGHT || "playwright");
(async () => {
  const [root, out] = process.argv.slice(2);
  const b = await chromium.launch(); const errors = [];
  const p = await b.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1 });
  p.on("pageerror", (e) => errors.push(String(e)));
  const shot = (name, opts = {}) => p.screenshot({ path: `${out}/${name}.jpg`, type: "jpeg", quality: 80, ...opts });
  const runToEnd = async () => { for (let i = 0; i < 60; i++) { if ((await p.textContent("#mStatus")) !== "running") break; await p.click("#step10"); await p.waitForTimeout(80); } };

  await p.goto(root + "simulation/index.html"); await p.waitForTimeout(400); await shot("01-hub");

  await p.goto(root + "simulation/01-segregation/index.html");
  await p.waitForFunction(() => document.getElementById("mT").textContent !== "–");
  await p.click('#s-intro button[data-setup]'); await p.waitForTimeout(300); await runToEnd();
  const box = await p.locator("#grid").boundingBox(); await p.mouse.click(box.x + box.width * 0.42, box.y + box.height * 0.37); await p.waitForTimeout(300);
  await p.$eval("#s-intro details.found", (d) => (d.open = true));
  await shot("03-intro-run-inspector");

  await p.click('#s-a button[data-key="20"]'); await p.waitForTimeout(300); await runToEnd();
  await p.$eval('details.found[data-inv="A:20"]', (d) => { d.open = true; });
  await p.$eval('details.found[data-inv="A:20"]', (d) => d.scrollIntoView({ block: "center" })); await p.waitForTimeout(300);
  await shot("04-investigation-a");

  await p.click('#tabs button[data-pane="source"]'); await p.selectOption("#variantSel", "example-schelling-1971");
  await p.click("#showDiff"); await p.waitForTimeout(400);
  await p.$eval("#lab", (s) => s.scrollIntoView()); await p.waitForTimeout(300);
  await shot("05-source-variant-diff");

  await p.click('#tabs button[data-pane="batch"]'); await p.fill("#bSeeds", "10");
  await p.click("#bRun"); await p.waitForFunction(() => !document.getElementById("bRun").disabled, null, { timeout: 300000 });
  await p.$eval("#pane-batch", (s) => s.scrollIntoView()); await p.waitForTimeout(300);
  await shot("06-batch-sweep");

  const m = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await m.goto(root + "simulation/01-segregation/index.html"); await m.waitForFunction(() => document.getElementById("mT").textContent !== "–");
  await m.screenshot({ path: `${out}/07-mobile.jpg`, type: "jpeg", quality: 75 });
  console.log(JSON.stringify({ errors })); await b.close();
})();
