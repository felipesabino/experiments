// Module 01 page logic: stage, essay setups, source editor, variants, batch runner, notebook.
// Model code (baseline or edited) only ever runs inside SimLab workers, never on this page.
"use strict";

const $ = (id) => document.getElementById(id);
const BASE_SOURCE = segregationModel.toString();
const FALLBACK = { size: 50, vacancy: 0.1, shareA: 0.5, threshold: 0.3, maxSteps: 1000 };
const COLORS = { 0: "#ece8de", 1: "#2f6db5", 2: "#e0892b" };
const fmtPct = (x) => (x * 100).toFixed(1) + "%";
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const store = {
  get(k, d) { try { const v = localStorage.getItem("sim01:" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("sim01:" + k, JSON.stringify(v)); } catch (e) { showError("stageErr", "Could not save to localStorage: " + e.message); } },
};

function download(name, text, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function showError(id, msg) { $(id).textContent = msg || ""; }

// ---------- sources and variants ----------
const BASELINE = { id: "baseline", name: "Baseline", description: "Schelling-type model: Moore neighbourhood, no wrap, random sequential order, unsatisfied households jump to a random empty home.", source: BASE_SOURCE };
const EXAMPLES = SEG_VARIANTS.map((v) => ({ id: v.id, name: v.name, description: v.description, source: applyVariant(BASE_SOURCE, v), example: true }));
let userVariants = store.get("variants", []);
const allSources = () => [BASELINE, ...EXAMPLES, ...userVariants];
const findSource = (id) => allSources().find((v) => v.id === id);
const hashOf = (src) => SimLab.hashSource(src);

// ---------- stage ----------
const stage = {
  name: "Baseline", source: BASE_SOURCE, hash: hashOf(BASE_SOURCE),
  params: { ...FALLBACK }, defs: null, seed: 1,
  worker: null, snap: null, history: [], changes: [],
  queue: Promise.resolve(), busy: false, playing: false, acc: 0, last: 0,
  selected: null, mask: null, setup: null, lastBatchId: null,
};

function call(type, payload, timeout) {
  const w = stage.worker;
  const p = stage.queue.then(() => w.call(type, payload, timeout));
  stage.queue = p.catch(() => {});
  return p.catch((err) => { stopPlay(); showError("stageErr", `${err.kind || "error"}: ${err.message}${err.line ? ` (model line ${err.line})` : ""}`); throw err; });
}

async function loadModel(source, name) {
  if (stage.worker) stage.worker.terminate();
  stopPlay();
  showError("stageErr", "");
  const w = new SimLab.ModelWorker(source);
  stage.worker = w;
  const ready = await w.start(); // throws { kind, message, line }
  stage.source = source; stage.name = name; stage.hash = w.hash; stage.defs = ready.params;
  for (const [k, d] of Object.entries(stage.defs)) if (!(k in stage.params)) stage.params[k] = d.default;
  stage.queue = Promise.resolve();
  $("variantBadge").textContent = name;
  $("hashBadge").textContent = "model " + w.hash;
  buildParamControls();
  await reset();
}

async function reset() {
  stopPlay();
  showError("stageErr", "");
  if (!stage.worker || stage.worker.dead) {
    try { await loadModel(stage.source, stage.name); } catch (err) { showError("stageErr", `${err.kind}: ${err.message}${err.line ? ` (line ${err.line})` : ""}`); }
    return;
  }
  const r = await call("init", { params: stage.params, seed: stage.seed });
  stage.snap = r; stage.history = r.history.slice(); stage.changes = []; stage.mask = null;
  await refreshExtras();
  render();
}

async function doStep(n) {
  if (!stage.snap || stage.snap.status !== "running") return;
  const r = await call("step", { n });
  stage.snap = r;
  stage.history.push(...r.history);
  await refreshExtras();
  if (r.status !== "running" && setupStillLoaded()) {
    // Only after the run ends, with the setup unchanged, and with the model the explanation describes.
    if (stage.hash === BASE_HASH) { unlock(stage.setup.inv); if (stage.setup.key) unlock(stage.setup.inv + ":" + stage.setup.key); }
    // H2 compares with the baseline, so it waits for the baseline run (H) too.
    if (stage.setup.inv === "H" && stage.hash === S1971_HASH && !document.querySelector('details.found[data-inv="H"]').hasAttribute("data-locked")) unlock("H2");
  }
  if (r.status !== "running") stopPlay();
  render();
}

async function refreshExtras() {
  stage.mask = $("fade").checked ? (await call("satisfaction")).mask : null;
  if (stage.selected != null && stage.snap && stage.selected < stage.snap.grid.length) {
    const { info } = await call("inspect", { cell: stage.selected });
    renderInspector(info);
  }
}

function tick(now) {
  const dt = Math.min(250, now - (stage.last || now));
  stage.last = now;
  if (stage.playing && !stage.busy && stage.snap && stage.snap.status === "running") {
    stage.acc = Math.min(stage.acc + (+$("speed").value * dt) / 1000, 60);
    const n = Math.floor(stage.acc);
    if (n >= 1) {
      stage.acc -= n;
      stage.busy = true;
      doStep(n).catch(() => {}).finally(() => (stage.busy = false));
    }
  }
  requestAnimationFrame(tick);
}
function stopPlay() { stage.playing = false; $("play").textContent = "Run"; }

// ---------- rendering ----------
function drawGrid(canvas, grid, size, mask, selected) {
  const px = Math.max(1, Math.floor(1120 / size));
  if (canvas.width !== size * px) { canvas.width = canvas.height = size * px; }
  const c = canvas.getContext("2d");
  c.fillStyle = "#f7f4ec";
  c.fillRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < grid.length; i++) {
    const x = (i % size) * px, y = Math.floor(i / size) * px;
    c.globalAlpha = mask && mask[i] === 1 ? 0.22 : 1;
    c.fillStyle = COLORS[grid[i]];
    c.fillRect(x, y, px, px);
  }
  c.globalAlpha = 1;
  if (selected != null) {
    const x = (selected % size) * px, y = Math.floor(selected / size) * px;
    c.strokeStyle = "#111"; c.lineWidth = Math.max(2, px / 6);
    c.strokeRect(x - px, y - px, px * 3, px * 3);
  }
}

function render() {
  const s = stage.snap;
  if (!s) return;
  const showStart = $("showStart").checked && s.initialGrid;
  drawGrid($("grid"), showStart ? s.initialGrid : s.grid, stage.params.size, showStart ? null : stage.mask, stage.selected);
  $("overlay").style.display = showStart ? "block" : "none";
  const m = s.metrics;
  $("mSim").textContent = fmtPct(m.similarity);
  $("mUns").textContent = `${m.unsatisfied} (${fmtPct(m.unsatisfiedShare)})`;
  $("mMoves").textContent = m.moves;
  $("mT").textContent = s.t;
  const label = { running: "running", converged: "settled", stuck: "stuck", "max-steps": "not settled" }[s.status] || s.status;
  $("mStatus").textContent = label;
  $("mStatus").className = "status " + s.status;
  $("threshold").value = stage.params.threshold;
  $("o-threshold").textContent = Math.round(stage.params.threshold * 100) + "%";
  $("o-speed").textContent = $("speed").value;
  drawChart();
  const p = stage.params;
  let log = `seed ${stage.seed} · θ ${p.threshold} · ${p.size}×${p.size} · ${Math.round(p.vacancy * 100)}% empty · A ${Math.round(p.shareA * 100)}% · max ${p.maxSteps} steps · ${stage.name} ${stage.hash} · grid ${s.gridHash.slice(0, 8)}`;
  if (stage.changes.length) log += " · changed mid-run: " + stage.changes.map((c) => `${c.key}→${c.value} at t=${c.t}`).join(", ") + " (not reproducible from seed and parameters alone)";
  $("runlog").textContent = log;
}

function drawChart() {
  const cv = $("chart"), c = cv.getContext("2d"), W = cv.width, H = cv.height, L = 70, B = 40, T = 12, R = 12;
  c.clearRect(0, 0, W, H);
  c.font = "20px system-ui"; c.fillStyle = "#6f6a60"; c.strokeStyle = "#e3dccb"; c.lineWidth = 1;
  for (const y of [0, 0.25, 0.5, 0.75, 1]) {
    const Y = H - B - y * (H - B - T);
    c.beginPath(); c.moveTo(L, Y); c.lineTo(W - R, Y); c.stroke();
    c.fillText(Math.round(y * 100) + "%", 8, Y + 7);
  }
  const h = stage.history, n = Math.max(h.length - 1, 1);
  c.fillText("step 0", L, H - 10);
  const end = `step ${h.length ? h[h.length - 1].t : 0}`;
  c.fillText(end, W - R - c.measureText(end).width, H - 10);
  for (const [key, color] of [["similarity", "#a0522d"], ["unsatisfiedShare", "#6b8fb8"]]) {
    c.strokeStyle = color; c.lineWidth = 3; c.beginPath();
    h.forEach((m, k) => { const X = L + (k / n) * (W - L - R), Y = H - B - m[key] * (H - B - T); k ? c.lineTo(X, Y) : c.moveTo(X, Y); });
    c.stroke();
  }
  $("chartCaption").textContent = `single run · ${stage.name} ${stage.hash} · seed ${stage.seed}`;
}

function renderInspector(info) {
  if (!info) { $("why").textContent = "This model has no explain() function."; $("mini").innerHTML = ""; return; }
  $("mini").innerHTML = info.neighbourhood.flat().map((v, k) =>
    `<i style="background:${v < 0 ? "transparent" : COLORS[v]};${k === 4 ? "outline:2px solid #111;" : ""}${v < 0 ? "border:1px dashed #ccc;" : ""}"></i>`).join("");
  const head = info.group ? `<b>${info.group === 1 ? "Group A" : "Group B"}</b> at (${info.x}, ${info.y})` : `<b>Empty home</b> at (${info.x}, ${info.y})`;
  const nums = info.group ? `<br>similar ${info.same} · different ${info.other} · share ${info.ratio == null ? "n/a" : fmtPct(info.ratio)} · needs ≥ ${fmtPct(info.threshold)} · <b style="color:${info.satisfied ? "var(--good)" : "var(--bad)"}">${info.satisfied ? "satisfied" : "unsatisfied"}</b>` : "";
  $("why").innerHTML = `${head}${nums}<br><span class="hint">${esc(info.why || "")}</span>`;
}

// ---------- stage controls ----------
function buildParamControls() {
  const box = $("initParams");
  box.innerHTML = "";
  for (const [k, d] of Object.entries(stage.defs || {})) {
    if (k === "threshold") continue;
    const row = document.createElement("div");
    row.className = "slider";
    row.innerHTML = `<label title="${esc(d.doc || "")}">${esc(d.label || k)} <span class="hint">${d.live ? "(now)" : "(on reset)"}</span></label><input type="number" data-k="${k}" min="${d.min}" max="${d.max}" step="${d.step}" value="${stage.params[k]}"><output class="hint">${esc(d.unit || "")}</output>`;
    box.appendChild(row);
  }
  const t = stage.defs && stage.defs.threshold;
  if (t) { $("threshold").min = t.min; $("threshold").max = t.max; $("threshold").step = t.step; }
  $("paramDocs").innerHTML = `<table class="t"><tr><th>Parameter</th><th>Group</th><th>Default</th><th>Range</th><th>Applies</th><th>Meaning</th></tr>${Object.entries(stage.defs || {}).map(([k, d]) => `<tr><td><code>${k}</code><br>${esc(d.label || "")}</td><td>${esc(d.group || "")}</td><td class="num">${d.default}</td><td class="num">${d.min}–${d.max}</td><td>${d.live ? "immediately (logged)" : "on reset"}</td><td>${esc(d.doc || "")} ${d.unit ? `<span class="hint">(${esc(d.unit)})</span>` : ""}</td></tr>`).join("")}</table>`;
}

function readParamInputs() {
  for (const inp of $("initParams").querySelectorAll("input")) {
    const d = stage.defs[inp.dataset.k], v = +inp.value;
    if (!Number.isFinite(v)) continue;
    stage.params[inp.dataset.k] = Math.min(d.max, Math.max(d.min, v));
  }
}
function syncParamInputs() {
  for (const inp of $("initParams").querySelectorAll("input")) inp.value = stage.params[inp.dataset.k];
  $("seed").value = stage.seed;
}

async function liveUpdate(key, value) {
  stage.params[key] = value;
  if (stage.snap && stage.snap.t > 0) stage.changes.push({ t: stage.snap.t, key, value });
  try { stage.snap = { ...stage.snap, ...(await call("update", { key, value })) }; } catch { return; }
  await refreshExtras();
  render();
}

$("play").onclick = () => {
  if (stage.playing) return stopPlay();
  if (!stage.snap || stage.snap.status !== "running") return;
  stage.playing = true; stage.acc = 1; $("play").textContent = "Pause";
};
$("step1").onclick = () => { stopPlay(); doStep(1).catch(() => {}); };
$("step10").onclick = () => { stopPlay(); doStep(10).catch(() => {}); };
$("reset").onclick = () => reset().catch(() => {});
$("newSeed").onclick = () => { stage.seed = Math.floor(Math.random() * 1e6); $("seed").value = stage.seed; reset().catch(() => {}); };
$("seed").onchange = () => { stage.seed = Math.trunc(+$("seed").value) || 0; reset().catch(() => {}); };
$("threshold").oninput = (e) => { $("o-threshold").textContent = Math.round(e.target.value * 100) + "%"; };
$("threshold").onchange = (e) => liveUpdate("threshold", +e.target.value);
$("speed").oninput = () => ($("o-speed").textContent = $("speed").value);
$("fade").onchange = () => refreshExtras().then(render).catch(() => {});
$("showStart").onchange = render;
$("applyReset").onclick = () => {
  readParamInputs();
  // maxSteps is live: apply it as an update only if a run is in progress and nothing else changed
  reset().catch(() => {});
};
$("initParams").addEventListener("change", (e) => {
  const k = e.target.dataset.k;
  if (k && stage.defs[k].live) liveUpdate(k, Math.max(stage.defs[k].min, +e.target.value));
});
$("grid").onclick = async (ev) => {
  if (!stage.snap) return;
  const b = $("grid").getBoundingClientRect(), N = stage.params.size;
  const x = Math.floor(((ev.clientX - b.left) / b.width) * N), y = Math.floor(((ev.clientY - b.top) / b.height) * N);
  if (x < 0 || y < 0 || x >= N || y >= N) return;
  stage.selected = y * N + x;
  try { const { info } = await call("inspect", { cell: stage.selected }); renderInspector(info); } catch {}
  render();
};

// ---------- essay: setups, predictions, locked explanations ----------
/** True if the current run still uses the loaded setup: same parameters, same seed, no mid-run change. */
function setupStillLoaded() {
  const su = stage.setup;
  if (!su || stage.changes.length || stage.params.maxSteps < 1000) return false;
  return Object.entries(su.values).every(([k, v]) => (k === "seed" ? stage.seed === v : stage.params[k] === v));
}
const BASE_HASH = hashOf(BASE_SOURCE);
const finishedBatches = [];
const S1971_HASH = hashOf(EXAMPLES.find((v) => v.id === "example-schelling-1971").source);
function unlock(inv) {
  for (const d of document.querySelectorAll(`details.found[data-inv="${inv}"]`)) openFound(d);
}
function openFound(d) {
  if (!d.hasAttribute("data-locked")) return;
  d.removeAttribute("data-locked");
  const s = d.querySelector("summary");
  s.textContent = s.textContent.replace(/\s*\(opens[^)]*\)$/, "");
}
for (const d of document.querySelectorAll("details.found")) d.addEventListener("toggle", () => { if (d.open && d.hasAttribute("data-locked")) d.open = false; });

for (const b of document.querySelectorAll("button[data-setup]")) {
  b.onclick = async () => {
    const setup = JSON.parse(b.dataset.setup);
    for (const x of document.querySelectorAll("button[data-setup].loaded")) x.classList.remove("loaded");
    b.classList.add("loaded");
    if ("seed" in setup) stage.seed = setup.seed;
    for (const [k, v] of Object.entries(setup)) if (k !== "seed") stage.params[k] = v;
    stage.setup = { inv: b.closest("section").dataset.inv, key: b.dataset.key, values: setup };
    syncParamInputs();
    await reset().catch(() => {});
    if (matchMedia("(max-width: 900px)").matches) $("stage").scrollIntoView({ behavior: "smooth" });
  };
}

for (const card of document.querySelectorAll(".predict")) {
  const q = card.cloneNode(true);
  q.querySelectorAll("h4, .opts, .saved").forEach((x) => x.remove());
  const question = q.textContent.replace(/\s+/g, " ").trim();
  for (const b of card.querySelectorAll(".opts button")) {
    b.onclick = () => {
      card.querySelectorAll(".opts button").forEach((x) => x.classList.remove("on"));
      b.classList.add("on");
      addNote("prediction", `${question} → ${b.textContent}`);
      card.querySelector(".saved").textContent = "Saved to the notebook with the current run context.";
    };
  }
}

$("multiplesBtn").onclick = async () => {
  const box = $("multiples");
  box.innerHTML = '<span class="hint">running 6 seeds…</span>';
  const params = { ...stage.params };
  const jobs = [1, 2, 3, 4, 5, 6].map((seed) => ({ params, seed, returnGrid: true, tags: {} }));
  const { rows, failed } = await SimLab.runBatch(stage.source, jobs, { runTimeoutMs: 10000 }).done;
  box.innerHTML = "";
  for (const r of rows) {
    const f = document.createElement("figure");
    const cv = document.createElement("canvas");
    drawGrid(cv, r.grid, params.size, null, null);
    f.appendChild(cv);
    f.insertAdjacentHTML("beforeend", `<figcaption>seed ${r.seed} · ${fmtPct(r.similarity)} · ${r.status === "converged" ? `settled t=${r.steps}` : r.status}</figcaption>`);
    box.appendChild(f);
  }
  if (failed.length) box.insertAdjacentHTML("beforeend", `<p class="err">${failed.length} run(s) failed: ${esc(failed[0].error.message)}</p>`);
  // The B explanation describes the B setup on the baseline only.
  const bSetup = JSON.parse(document.querySelector("#s-b button[data-setup]").dataset.setup);
  const sameSetup = Object.entries(bSetup).every(([k, v]) => k === "seed" || params[k] === v) && params.maxSteps >= 1000;
  if (sameSetup && stage.source === BASE_SOURCE && !failed.length) unlock("B");
};

// ---------- tabs ----------
for (const b of $("tabs").querySelectorAll("button")) {
  b.onclick = () => {
    $("tabs").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
    document.querySelectorAll(".pane").forEach((p) => p.classList.toggle("on", p.id === "pane-" + b.dataset.pane));
    if (b.dataset.pane === "source") editor.requestMeasure();
  };
}

// ---------- source editor and variants ----------
let editorSourceId = "baseline";
const editor = new CM.EditorView({
  parent: $("editor"),
  state: CM.EditorState.create({
    doc: BASE_SOURCE,
    extensions: [CM.basicSetup, CM.javascript(), CM.lintGutter(), CM.keymap.of([CM.indentWithTab]),
      CM.EditorView.updateListener.of((u) => { if (u.docChanged) updateEditorBadge(); })],
  }),
});
const editorText = () => editor.state.doc.toString();
function setEditorText(text) { editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: text } }); }
function updateEditorBadge() {
  const src = findSource(editorSourceId), text = editorText();
  const dirty = !src || src.source !== text;
  $("editorHash").textContent = `hash ${hashOf(text)}${dirty ? " · edited, not saved" : ""}`;
  $("saveVariant").disabled = !(src && !src.example && src.id !== "baseline") || !dirty;
  $("deleteVariant").disabled = !(src && !src.example && src.id !== "baseline");
}
function fillVariantSelects() {
  const opts = (sel) => allSources().map((v) => `<option value="${esc(v.id)}"${v.id === sel ? " selected" : ""}>${esc(v.name)} (${hashOf(v.source)})</option>`).join("");
  $("variantSel").innerHTML = opts(editorSourceId);
  const cur = $("bModel").value || "stage";
  $("bModel").innerHTML = `<option value="stage">Model on the stage</option>` + opts(cur) + importedOption();
  $("bModel").value = [...$("bModel").options].some((o) => o.value === cur) ? cur : "stage";
}
function selectSource(id) {
  const src = findSource(id);
  if (!src) return;
  editorSourceId = id;
  setEditorText(src.source);
  $("variantDesc").textContent = src.description || "";
  $("diff").hidden = true;
  fillVariantSelects();
  updateEditorBadge();
}
$("variantSel").onchange = (e) => {
  const cur = findSource(editorSourceId);
  if (cur && cur.source !== editorText() && !confirm("Discard unsaved edits?")) { e.target.value = editorSourceId; return; }
  selectSource(e.target.value);
};

async function runSourceOnStage(text, name) {
  showError("srcErr", "");
  editor.dispatch(CM.setDiagnostics(editor.state, []));
  try {
    await loadModel(text, name);
    $("srcErr").innerHTML = `<span style="color:var(--good)">Running on the stage as "${esc(name)}" (${hashOf(text)}). <a href="#stage">Go to the stage ↑</a></span>`;
  } catch (err) {
    showError("srcErr", `${err.kind === "syntax" ? "Syntax error" : err.kind === "timeout" ? "Timeout" : "Error"}${err.line ? ` at line ${err.line}` : ""}: ${err.message}`);
    if (err.line && err.line <= editor.state.doc.lines) {
      const line = editor.state.doc.line(err.line);
      editor.dispatch(CM.setDiagnostics(editor.state, [{ from: line.from, to: line.to, severity: "error", message: err.message }]));
      editor.dispatch({ selection: { anchor: line.from }, scrollIntoView: true });
    }
    // keep the previous model on the stage
    if (!stage.worker || stage.worker.dead) loadModel(stage.source, stage.name).catch(() => {});
  }
}
$("runSource").onclick = () => {
  const src = findSource(editorSourceId), text = editorText();
  const name = src && src.source === text ? src.name : `${src ? src.name : "Draft"} (edited)`;
  runSourceOnStage(text, name);
};
$("saveAs").onclick = () => {
  const name = prompt("Name for this variant:", "My variant");
  if (!name) return;
  const description = prompt("One line: what does it change?", "") || "";
  const v = { id: "v-" + Date.now().toString(36), name, description, source: editorText(), created: new Date().toISOString() };
  userVariants.push(v);
  store.set("variants", userVariants);
  selectSource(v.id);
};
$("saveVariant").onclick = () => {
  const v = userVariants.find((x) => x.id === editorSourceId);
  if (!v) return;
  // Results keep their own copy of the source, so saving never rewrites past results.
  v.source = editorText(); v.updated = new Date().toISOString();
  store.set("variants", userVariants);
  fillVariantSelects(); updateEditorBadge();
};
$("deleteVariant").onclick = () => {
  const v = userVariants.find((x) => x.id === editorSourceId);
  if (!v || !confirm(`Delete variant "${v.name}"? Saved results keep their copy of its source.`)) return;
  userVariants = userVariants.filter((x) => x !== v);
  store.set("variants", userVariants);
  selectSource("baseline");
};
$("restore").onclick = () => { selectSource("baseline"); runSourceOnStage(BASE_SOURCE, "Baseline"); };
$("showDiff").onclick = () => {
  const el = $("diff");
  if (!el.hidden) { el.hidden = true; return; }
  el.innerHTML = lineDiff(BASE_SOURCE, editorText());
  el.hidden = false;
};

/** Line diff (LCS) with 2 lines of context. */
function lineDiff(a, b) {
  const A = a.split("\n"), B = b.split("\n"), n = A.length, m = B.length;
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const ops = [];
  let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && A[i] === B[j]) { ops.push([" ", A[i]]); i++; j++; }
    else if (j < m && (i === n || L[i][j + 1] >= L[i + 1][j])) { ops.push(["+", B[j]]); j++; }
    else { ops.push(["-", A[i]]); i++; }
  }
  if (!ops.some((o) => o[0] !== " ")) return '<span class="ctx">No differences from the baseline.</span>';
  const keep = ops.map((o, k) => o[0] !== " " || ops.slice(Math.max(0, k - 2), k + 3).some((x) => x[0] !== " "));
  let out = "", skipped = false;
  ops.forEach(([op, text], k) => {
    if (!keep[k]) { if (!skipped) out += '<span class="ctx">⋯</span>'; skipped = true; return; }
    skipped = false;
    out += `<span class="${op === "+" ? "add" : op === "-" ? "del" : ""}">${op} ${esc(text)}</span>\n`;
  });
  return out;
}

// ---------- batch experiments ----------
let imported = null; // { name, hash, source } from an imported JSON file
let currentRecord = null;
let batchCtl = null;
const importedOption = () => (imported ? `<option value="imported">Imported: ${esc(imported.name)} (${imported.hash})</option>` : "");
const METRICS = {
  similarity: "Mean share of similar neighbours over households with ≥1 occupied neighbour, at the end of the run",
  mixedEdgeShare: "A–B pairs / all occupied neighbour pairs, at the end",
  unsatisfiedShare: "Unsatisfied households / all households, at the end",
  steps: "Steps until settled, stuck, or max steps",
  totalMoves: "Total moves in the run",
  status: "converged (settled) | stuck | max-steps (not settled)",
};

function batchModel() {
  const id = $("bModel").value;
  if (id === "stage") return { name: stage.name, source: stage.source };
  if (id === "imported" && imported) return { name: imported.name, source: imported.source };
  const s = findSource(id);
  return { name: s.name, source: s.source };
}
function batchConfig() {
  const values = $("bValues").value.split(",").map((x) => +x.trim()).filter((x) => Number.isFinite(x));
  const nSeeds = Math.max(1, Math.trunc(+$("bSeeds").value)), seed0 = Math.trunc(+$("bSeed0").value);
  let fixed;
  try { fixed = JSON.parse($("bFixed").value); } catch { throw new Error("Fixed parameters must be valid JSON"); }
  const m = batchModel();
  return {
    module: "01-segregation",
    model: { name: m.name, hash: hashOf(m.source) },
    sweep: { param: $("bParam").value, values },
    seeds: Array.from({ length: nSeeds }, (_, k) => seed0 + k),
    fixed: (({ [$("bParam").value]: _swept, ...rest }) => rest)({ ...FALLBACK, ...fixed }),
    runTimeoutS: Math.max(1, +$("bTimeout").value || 10),
    termination: "settled (no unsatisfied), stuck (no move possible), or maxSteps",
  };
}
function showConfig() { try { $("bConfig").value = JSON.stringify(batchConfig(), null, 2); } catch (e) { $("bConfig").value = e.message; } }
for (const id of ["bModel", "bParam", "bValues", "bSeeds", "bSeed0", "bFixed", "bTimeout"]) $(id).addEventListener("change", showConfig);

$("bRun").onclick = async () => {
  let cfg;
  try { cfg = batchConfig(); } catch (e) { showError("bFailed", e.message); return; }
  if (!cfg.sweep.values.length) { showError("bFailed", "Give at least one value."); return; }
  showError("bFailed", "");
  const { source, name } = batchModel();
  const jobs = [];
  for (const v of cfg.sweep.values) for (const seed of cfg.seeds) { const params = { ...cfg.fixed, [cfg.sweep.param]: v }; jobs.push({ params, seed, tags: { value: v, params } }); }
  const started = Date.now();
  $("bRun").disabled = true; $("bCancel").disabled = false;
  const record = { id: "exp-" + started.toString(36), created: new Date(started).toISOString(), config: cfg, model: { name, hash: hashOf(source), source }, metricDefinitions: METRICS, environment: navigator.userAgent, rows: [], failed: [] };
  batchCtl = SimLab.runBatch(source, jobs, {
    runTimeoutMs: cfg.runTimeoutS * 1000,
    onProgress: (done, total, rows, failed) => {
      $("bBar").style.width = (100 * done) / total + "%";
      $("bStatus").textContent = `${done} / ${total} runs · ${failed.length} failed`;
      if (done % 10 === 0 || done === total) { record.rows = rows; record.failed = failed; showRecord(record); }
    },
  });
  const res = await batchCtl.done;
  record.rows = res.rows; record.failed = res.failed.map((f) => ({ ...f, error: { kind: f.error.kind, message: f.error.message, line: f.error.line } }));
  record.cancelled = res.cancelled; record.runtimeMs = Date.now() - started;
  $("bStatus").textContent = `${res.rows.length} runs done, ${record.failed.length} failed${res.cancelled ? ", cancelled" : ""} · ${(record.runtimeMs / 1000).toFixed(1)} s`;
  $("bRun").disabled = false; $("bCancel").disabled = true;
  showRecord(record);
  const hist = store.get("experiments", []);
  hist.unshift(record);
  store.set("experiments", hist.slice(0, 8));
  stage.lastBatchId = record.id;
  fillHistory();
  unlock("E");
  if (!res.cancelled && !record.failed.length && (cfg.fixed.maxSteps ?? 1000) >= 1000) {
    finishedBatches.push({ hash: record.model.hash, param: cfg.sweep.param, fixed: cfg.fixed, values: cfg.sweep.values });
    // A block with data-batch opens when every batch it describes has finished: same model, parameter, fixed values, and all its swept values.
    const has = (q) => finishedBatches.some((b) => b.hash === (q.model === "1971" ? S1971_HASH : BASE_HASH) && b.param === q.param
      && Object.entries(q.fixed).every(([k, v]) => b.fixed[k] === v) && q.values.every((v) => b.values.some((x) => Math.abs(x - v) < 1e-9)));
    for (const d of document.querySelectorAll("details.found[data-batch][data-locked]")) if (JSON.parse(d.dataset.batch).every(has)) openFound(d);
  }
};
$("bCancel").onclick = () => batchCtl && batchCtl.cancel();

function showRecord(rec) {
  currentRecord = rec;
  $("bExportJson").disabled = $("bExportCsv").disabled = !rec.rows.length;
  drawStrip(rec);
  $("bTable").innerHTML = summaryTable(rec);
  showError("bFailed", rec.failed.length ? `Failed runs (${rec.failed.length}): ` + rec.failed.slice(0, 5).map((f) => `value ${f.value} seed ${f.seed}: ${f.error.message}`).join("; ") : "");
}

const quantile = (xs, q) => { const s = xs.slice().sort((a, b) => a - b); if (!s.length) return NaN; const p = (s.length - 1) * q, lo = Math.floor(p); return s[lo] + (s[Math.min(lo + 1, s.length - 1)] - s[lo]) * (p - lo); };
function groups(rec) {
  const g = new Map(rec.config.sweep.values.map((v) => [v, []]));
  for (const r of rec.rows) (g.get(r.value) || g.set(r.value, []).get(r.value)).push(r);
  return g;
}
function summaryTable(rec) {
  const key = $("bMetric").value;
  const f = (x) => (Number.isFinite(x) ? (Math.abs(x) >= 10 ? x.toFixed(0) : x.toFixed(3)) : "–");
  let html = `<table class="t"><tr><th>${esc(rec.config.sweep.param)}</th><th>n</th><th>settled</th><th>median</th><th>IQR</th><th>mean</th><th>SD</th><th>95% CI of mean*</th><th>min–max</th></tr>`;
  for (const [v, rows] of groups(rec)) {
    const xs = rows.map((r) => r[key]), n = xs.length;
    const mean = xs.reduce((a, b) => a + b, 0) / n;
    const sd = n > 1 ? Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1)) : NaN;
    const half = 1.96 * sd / Math.sqrt(n);
    html += `<tr><td class="num">${v}</td><td class="num">${n}</td><td class="num">${n ? Math.round((100 * rows.filter((r) => r.status === "converged").length) / n) + "%" : "–"}</td><td class="num">${f(quantile(xs, 0.5))}</td><td class="num">${f(quantile(xs, 0.25))}–${f(quantile(xs, 0.75))}</td><td class="num">${f(mean)}</td><td class="num">${f(sd)}</td><td class="num">${f(mean - half)}–${f(mean + half)}</td><td class="num">${f(Math.min(...xs))}–${f(Math.max(...xs))}</td></tr>`;
  }
  return html + `</table><p class="hint">* Normal approximation (mean ± 1.96·SD/√n). It is misleading when runs split into settled and not-settled groups: read the dots first. Metric: ${esc(METRICS[key])}.</p>`;
}

function drawStrip(rec) {
  const cv = $("strip"), c = cv.getContext("2d"), W = cv.width, H = cv.height, L = 110, B = 70, T = 20, R = 20;
  const key = $("bMetric").value, vals = rec.config.sweep.values, g = groups(rec);
  c.clearRect(0, 0, W, H);
  const all = rec.rows.map((r) => r[key]);
  const isShare = ["similarity", "mixedEdgeShare", "unsatisfiedShare"].includes(key);
  const ymax = isShare ? 1 : Math.max(1, ...all) * 1.05;
  const Y = (v) => H - B - (v / ymax) * (H - B - T);
  c.font = "22px system-ui"; c.fillStyle = "#6f6a60"; c.strokeStyle = "#eee8db"; c.lineWidth = 1.5;
  for (let k = 0; k <= 4; k++) {
    const v = (ymax * k) / 4, y = Y(v);
    c.beginPath(); c.moveTo(L, y); c.lineTo(W - R, y); c.stroke();
    c.fillText(isShare ? Math.round(v * 100) + "%" : Math.round(v), 10, y + 8);
  }
  const colW = (W - L - R) / Math.max(1, vals.length);
  vals.forEach((v, k) => {
    const cx = L + colW * (k + 0.5), rows = g.get(v) || [];
    c.fillStyle = "#6f6a60"; c.fillText(String(v), cx - c.measureText(String(v)).width / 2, H - B + 34);
    rows.forEach((r, j) => {
      const jitter = ((j % 11) - 5) * Math.min(6, colW / 26);
      c.beginPath(); c.arc(cx + jitter, Y(r[key]), 7, 0, 7);
      c.strokeStyle = c.fillStyle = "#a0522d"; c.lineWidth = 2.5;
      r.status === "converged" ? c.fill() : c.stroke();
    });
    if (rows.length) { const med = quantile(rows.map((r) => r[key]), 0.5); c.strokeStyle = "#222"; c.lineWidth = 4; c.beginPath(); c.moveTo(cx - colW * 0.3, Y(med)); c.lineTo(cx + colW * 0.3, Y(med)); c.stroke(); }
  });
  c.fillStyle = "#222"; c.fillText(rec.config.sweep.param, L + (W - L - R) / 2 - 30, H - 10);
  const n = rec.config.seeds.length;
  $("bCaption").textContent = `multiple runs · ${n} seeds per value · ${rec.model.name} ${rec.model.hash} · ${rec.id}${rec.cancelled ? " · cancelled" : ""}`;
}
$("bMetric").onchange = () => currentRecord && showRecord(currentRecord);

$("bExportJson").onclick = () => currentRecord && download(`${currentRecord.id}.json`, JSON.stringify(currentRecord, null, 2), "application/json");
$("bExportCsv").onclick = () => {
  if (!currentRecord) return;
  const cols = ["value", "seed", "status", "steps", "similarity", "mixedEdgeShare", "unsatisfiedShare", "unsatisfied", "agents", "totalMoves", "gridHash", "ms"];
  const head = ["experiment", "model_hash", currentRecord.config.sweep.param, ...cols.slice(1)];
  const lines = currentRecord.rows.map((r) => [currentRecord.id, currentRecord.model.hash, ...cols.map((k) => r[k])].join(","));
  download(`${currentRecord.id}.csv`, [head.join(","), ...lines].join("\n"), "text/csv");
};
$("bImport").onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const rec = JSON.parse(await file.text());
    if (!rec.config || !rec.model || typeof rec.model.source !== "string") throw new Error("Not an experiment file from this module");
    if (hashOf(rec.model.source) !== rec.model.hash) throw new Error("The model source in the file does not match its hash");
    imported = { name: rec.model.name, hash: rec.model.hash, source: rec.model.source };
    fillVariantSelects();
    $("bModel").value = "imported";
    $("bParam").value = rec.config.sweep.param;
    $("bValues").value = rec.config.sweep.values.join(",");
    $("bSeeds").value = rec.config.seeds.length;
    $("bSeed0").value = rec.config.seeds[0];
    $("bFixed").value = JSON.stringify(rec.config.fixed);
    $("bTimeout").value = rec.config.runTimeoutS || 10;
    showConfig();
    if (rec.rows) showRecord(rec);
    $("bStatus").textContent = `Imported ${rec.id}. Press "Run experiment" to repeat it and compare grid hashes.`;
  } catch (err) { showError("bFailed", "Import failed: " + err.message); }
  e.target.value = "";
};
function fillHistory() {
  const hist = store.get("experiments", []);
  $("bHistory").innerHTML = `<option value="">—</option>` + hist.map((r) => `<option value="${r.id}">${r.id} · ${esc(r.model.name)} ${r.model.hash} · ${r.config.sweep.param} · ${r.rows.length} runs${r.cancelled ? " · cancelled" : ""}</option>`).join("");
}
$("bHistory").onchange = (e) => { const r = store.get("experiments", []).find((x) => x.id === e.target.value); if (r) showRecord(r); };

// ---------- notebook ----------
let notes = store.get("notes", []);
function addNote(kind, text) {
  const s = stage.snap;
  notes.unshift({
    id: Date.now().toString(36), kind, text, created: new Date().toISOString(),
    ctx: { t: s ? s.t : 0, seed: stage.seed, params: { ...stage.params }, model: `${stage.name} ${stage.hash}`, batch: stage.lastBatchId, midRunChanges: stage.changes.length },
  });
  store.set("notes", notes);
  renderNotes();
}
const ctxLine = (c) => `t=${c.t} · seed ${c.seed} · θ ${c.params.threshold} · ${c.params.size}² · vac ${c.params.vacancy} · A ${c.params.shareA} · ${c.model}${c.batch ? " · " + c.batch : ""}${c.midRunChanges ? " · changed mid-run" : ""}`;
function renderNotes() {
  $("notes").innerHTML = notes.length ? notes.map((n) => `<div class="note"><span class="kind">${esc(n.kind)}</span> <span class="hint">${n.created.slice(0, 16).replace("T", " ")}</span> <button data-del="${n.id}" style="float:right;padding:1px 7px">×</button><div>${esc(n.text)}</div><div class="ctx">${esc(ctxLine(n.ctx))}</div></div>`).join("") : '<p class="hint">No notes yet. Predictions you make in the essay appear here too.</p>';
}
$("notes").onclick = (e) => { const id = e.target.dataset && e.target.dataset.del; if (id && confirm("Delete this note?")) { notes = notes.filter((n) => n.id !== id); store.set("notes", notes); renderNotes(); } };
$("nAdd").onclick = () => { const t = $("nText").value.trim(); if (!t) return; addNote($("nKind").value, t); $("nText").value = ""; };
$("nExport").onclick = () => {
  const md = ["# Notebook — Simulation 01: the emergence of segregation", ""].concat(notes.slice().reverse().map((n) => `## ${n.kind} — ${n.created.slice(0, 16).replace("T", " ")}\n\n${n.text}\n\n\`${ctxLine(n.ctx)}\`\n`)).join("\n");
  download("segregation-notebook.md", md, "text/markdown");
};

// ---------- start ----------
selectSource("baseline");
stage.setup = { inv: "intro", values: JSON.parse(document.querySelector("#s-intro button[data-setup]").dataset.setup) }; // the default parameters
document.querySelector("#s-intro button[data-setup]").classList.add("loaded");
fillHistory();
renderNotes();
loadModel(BASE_SOURCE, "Baseline").then(showConfig).catch((err) => showError("stageErr", `${err.kind}: ${err.message}`));
requestAnimationFrame(tick);
