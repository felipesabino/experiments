// The example variants still apply to the baseline, run, and change only their mechanism.
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { read, defaults, fromRows } from "./load.mjs";

const ctx = vm.createContext({});
for (const f of ["lab/rng.js", "01-segregation/model.js", "01-segregation/variants.js"]) vm.runInContext(read(f), ctx, { filename: f });
const base = vm.runInContext("segregationModel.toString()", ctx);
const variants = vm.runInContext("SEG_VARIANTS", ctx);
const build = (src) => vm.runInContext(`(${src})`, ctx)();
const streams = (s) => vm.runInContext(`seedStreams(${s})`, ctx);
const hash = (g) => vm.runInContext("hashArray", ctx)(g);

function runModel(m, p, seed) {
  const r = streams(seed), s = m.init(p, r);
  while (s.status === "running") m.step(s, r);
  return s;
}

for (const v of variants) {
  test(`${v.name}: applies, runs, conserves agents`, () => {
    const src = vm.runInContext("applyVariant", ctx)(base, v);
    assert.notEqual(src, base);
    const m = build(src);
    assert.notEqual(m.id, "schelling-random-relocation");
    const p = defaults(m, { size: 30, threshold: 0.5, maxSteps: 300 });
    const s = runModel(m, p, 3);
    const n = (g, x) => g.reduce((a, b) => a + (b === x), 0);
    for (const x of [0, 1, 2]) assert.equal(n(s.grid, x), n(s.initialGrid, x));
    assert.ok(["converged", "stuck", "max-steps"].includes(s.status));
    assert.equal(hash(runModel(m, p, 3).grid), hash(s.grid), "reproducible");
  });
}

test("Schelling 1971 variant: stays when no vacancy would satisfy it (baseline moves)", () => {
  const m = build(vm.runInContext("applyVariant", ctx)(base, variants[0]));
  const baseline = build(base);
  const grid = () => fromRows(null, `
    AB
    B.`, 1);
  const r = streams(1);
  const s = grid(); m.step(s, r);
  assert.equal(s.lastMoves, 0);
  assert.equal(s.status, "stuck");
  const b = grid(); baseline.step(b, streams(1));
  assert.ok(b.lastMoves > 0);
});

test("mixed thresholds: thresholds travel with households", () => {
  const m = build(vm.runInContext("applyVariant", ctx)(base, variants[1]));
  const p = defaults(m, { size: 20, threshold: 0.5 });
  const r = streams(4), s = m.init(p, r);
  const sorted = (a) => [...a].filter((x, i) => s.grid[i]).sort().join(",");
  const before = sorted(s.thr);
  for (let k = 0; k < 10 && s.status === "running"; k++) m.step(s, r);
  assert.equal(sorted(s.thr), before);
});
