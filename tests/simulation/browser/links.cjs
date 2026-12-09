const { chromium } = require(process.env.PLAYWRIGHT || "playwright");
(async () => { const b = await chromium.launch(); const p = await b.newPage(); const out = {}; const errors = [];
p.on("pageerror", e => errors.push(String(e))); p.on("console", m => m.type() === "error" && errors.push(m.text()));
for (const base of process.argv.slice(2)) {
  const r = [];
  if (base.startsWith("http")) { await p.goto(base + "index.html"); await p.waitForSelector("a[href='./simulation/']"); await Promise.all([p.waitForURL(/simulation\/$/), p.click("a[href='./simulation/']")]); }
  else await p.goto(base + "simulation/index.html");
  r.push(p.url());
  await Promise.all([p.waitForURL(/01-segregation/), p.click("a[href='01-segregation/index.html']")]);
  await p.waitForFunction(() => document.getElementById("mT").textContent !== "–"); r.push(p.url(), "t=" + await p.textContent("#mT"));
  await Promise.all([p.waitForURL(/simulation\/index\.html$/), p.click("a.back")]); r.push(p.url());
  await Promise.all([p.waitForURL(/(site|8765)\/index\.html$/), p.click("a.back")]); r.push(p.url(), "tiles=" + await p.locator("a[href^='./']").count());
  out[base] = r;
}
console.log(JSON.stringify({ out, errors }, null, 1)); await b.close(); })().catch(e => { console.log("FAIL", e.message.split("\n")[0]); process.exit(1); });
