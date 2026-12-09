// Lab checks: source edit + run, syntax error, infinite loop, restore keeps variants, batch + export + import rerun, notebook, mobile screenshot.
const { chromium } = require(process.env.PLAYWRIGHT || "playwright");
const fs = require("fs");
(async () => {
  const url = process.argv[2], out = process.argv[3] || "/tmp";
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1400, height: 900 }, acceptDownloads: true });
  const p = await ctx.newPage();
  const errors = []; p.on("console", m => m.type() === "error" && errors.push(m.text())); p.on("pageerror", e => errors.push(String(e)));
  p.on("dialog", d => d.accept(d.type() === "prompt" ? (d.message().startsWith("Name") ? "Test variant" : "changes θ rule") : undefined));
  await p.goto(url); await p.waitForFunction(() => document.getElementById("mT").textContent !== "–");
  const r = {};
  const setDoc = (fn) => p.evaluate(fn);
  await p.click('#tabs button[data-pane="source"]');
  // 1. edit: everyone needs one more similar neighbour than baseline (threshold + 0.2)
  await p.evaluate(() => { const v = CM.EditorView.findFromDOM(document.querySelector(".cm-editor")); const t = v.state.doc.toString().replace("same >= state.p.threshold * total - 1e-9", "same >= Math.min(1, state.p.threshold + 0.2) * total - 1e-9"); v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: t } }); });
  await p.click("#runSource"); await p.waitForTimeout(800);
  r.editRun = { msg: await p.textContent("#srcErr"), badge: await p.textContent("#variantBadge"), hash: await p.textContent("#hashBadge") };
  await p.click("#step10"); await p.click("#step10"); await p.waitForTimeout(500); r.editSim = await p.textContent("#mSim");
  await p.click("#saveAs"); await p.waitForTimeout(300);
  r.variantsAfterSave = await p.evaluate(() => JSON.parse(localStorage.getItem("sim01:variants")).map(v => v.name));
  // 2. syntax error
  await p.evaluate(() => { const v = CM.EditorView.findFromDOM(document.querySelector(".cm-editor")); const t = v.state.doc.toString().replace("let moved = 0;", "let moved = ;"); v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: t } }); });
  await p.click("#runSource"); await p.waitForTimeout(800); r.syntax = await p.textContent("#srcErr");
  r.syntaxExpectedLine = await p.evaluate(() => CM.EditorView.findFromDOM(document.querySelector(".cm-editor")).state.doc.toString().split("\n").findIndex(l => l.includes("let moved = ;")) + 1);
  // 3. infinite loop in step
  await p.evaluate(() => { const v = CM.EditorView.findFromDOM(document.querySelector(".cm-editor")); const t = v.state.doc.toString().replace("let moved = ;", "let moved = 0; while (true) {}"); v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: t } }); });
  await p.click("#runSource"); await p.waitForTimeout(800);
  const t0 = Date.now(); await p.click("#step1"); await p.waitForFunction(() => document.getElementById("stageErr").textContent.includes("timeout"), null, { timeout: 6000 });
  r.loop = { err: await p.textContent("#stageErr"), ms: Date.now() - t0, uiResponsive: await p.evaluate(() => 1 + 1) };
  // 4. restore baseline keeps variants, survives reload
  await p.click("#restore"); await p.waitForTimeout(800);
  r.restore = { badge: await p.textContent("#variantBadge"), hash: await p.textContent("#hashBadge") };
  await p.reload(); await p.waitForFunction(() => document.getElementById("mT").textContent !== "–");
  r.variantsAfterReload = await p.evaluate(() => [...document.querySelectorAll("#variantSel option")].map(o => o.textContent));
  // 5. batch 8 x 20
  await p.click('#tabs button[data-pane="batch"]');
  await p.fill("#bValues", "0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8"); await p.fill("#bSeeds", "20");
  const tb = Date.now(); await p.click("#bRun");
  await p.waitForFunction(() => /160 runs done/.test(document.getElementById("bStatus").textContent), null, { timeout: 120000 });
  r.batch = { status: await p.textContent("#bStatus"), ms: Date.now() - tb, caption: await p.textContent("#bCaption") };
  await p.screenshot({ path: out + "/batch.png", fullPage: false, clip: { x: 0, y: 0, width: 1400, height: 900 } });
  const [dl] = await Promise.all([p.waitForEvent("download"), p.click("#bExportJson")]);
  const file = out + "/export.json"; await dl.saveAs(file);
  const rec = JSON.parse(fs.readFileSync(file, "utf8"));
  r.export = { id: rec.id, rows: rec.rows.length, hash: rec.model.hash, hasSource: rec.model.source.length > 1000, seeds: rec.config.seeds.length, failed: rec.failed.length };
  // 6. import and rerun -> identical grid hashes
  await p.setInputFiles("#bImport", file); await p.waitForTimeout(300);
  await p.click("#bRun");
  await p.waitForFunction(() => /160 runs done/.test(document.getElementById("bStatus").textContent), null, { timeout: 120000 });
  r.rerunIdentical = await p.evaluate((orig) => { const h = JSON.parse(localStorage.getItem("sim01:experiments"))[0]; return h.rows.length === orig.length && h.rows.every((x, i) => x.gridHash === orig[i].gridHash && x.seed === orig[i].seed); }, rec.rows);
  // 7. cancel
  await p.click("#bRun"); await p.waitForTimeout(400); await p.click("#bCancel");
  await p.waitForFunction(() => /cancelled/.test(document.getElementById("bStatus").textContent), null, { timeout: 10000 });
  r.cancel = await p.textContent("#bStatus");
  // 8. notebook
  await p.click('#tabs button[data-pane="notebook"]'); await p.fill("#nText", "θ=0.85 never settles"); await p.click("#nAdd");
  r.note = (await p.textContent("#notes")).slice(0, 200);
  // 9. mobile
  const m = await b.newPage({ viewport: { width: 390, height: 844 } }); await m.goto(url); await m.waitForTimeout(1200); await m.screenshot({ path: out + "/mobile.png" });
  r.mobileOverflow = await m.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  await b.close(); console.log(JSON.stringify({ ...r, errors }, null, 1));
})().catch(e => { console.error("FAILED", e.message); process.exit(1); });
