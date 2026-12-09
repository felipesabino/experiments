// Loads the classic browser scripts (rng.js, model.js) into one vm context for node tests.
import { readFileSync } from "node:fs";
import vm from "node:vm";

const root = new URL("../../site/simulation/", import.meta.url);
export const read = (rel) => readFileSync(new URL(rel, root), "utf8");

export function loadLab(modelRel = "01-segregation/model.js") {
  const ctx = vm.createContext({});
  vm.runInContext(read("lab/rng.js"), ctx, { filename: "rng.js" });
  vm.runInContext(read(modelRel), ctx, { filename: modelRel });
  const lab = vm.runInContext("({ seedStreams, cyrb53, hashArray, mixSeed, segregationModel })", ctx);
  return { ...lab, model: lab.segregationModel(), ctx };
}

export function defaults(model, over = {}) {
  const p = {};
  for (const [k, d] of Object.entries(model.params)) p[k] = d.default;
  return { ...p, ...over };
}

/** Build a state by hand from rows like "AB.\n..A" (A=1, B=2, .=0). */
export function fromRows(model, text, threshold = 0.5) {
  const rows = text.trim().split("\n").map((r) => r.trim());
  const size = rows.length;
  const grid = new Int8Array(size * size);
  rows.forEach((r, y) => [...r].forEach((c, x) => (grid[y * size + x] = c === "A" ? 1 : c === "B" ? 2 : 0)));
  return { p: { size, vacancy: 0, shareA: 0.5, threshold, maxSteps: 1000 }, size, grid, initialGrid: grid.slice(), t: 0, lastMoves: 0, totalMoves: 0, status: "running" };
}

export function run(lab, p, steps = Infinity) {
  const rng = lab.seedStreams(p.seed ?? 1);
  const s = lab.model.init(p, rng);
  for (let i = 0; i < steps && s.status === "running"; i++) lab.model.step(s, rng);
  return s;
}
