// Verification of the baseline model: invariants, limiting cases, metric definitions.
import test from "node:test";
import assert from "node:assert/strict";
import { loadLab, defaults, fromRows, run } from "./load.mjs";

const lab = loadLab();
const { model } = lab;
const count = (g, v) => g.reduce((n, x) => n + (x === v), 0);

test("init places exact counts and is reproducible", () => {
  const p = defaults(model, { size: 40, vacancy: 0.1, shareA: 0.3 });
  const a = model.init(p, lab.seedStreams(7)), b = model.init(p, lab.seedStreams(7)), c = model.init(p, lab.seedStreams(8));
  assert.equal(count(a.grid, 0), 160);
  assert.equal(count(a.grid, 1), Math.round(1440 * 0.3));
  assert.deepEqual([...a.grid], [...b.grid]);
  assert.notDeepEqual([...a.grid], [...c.grid]);
});

test("population and vacancy are conserved every step; agents only on valid cells", () => {
  for (const seed of [1, 2, 3]) {
    const p = defaults(model, { size: 30, threshold: 0.6, seed });
    const rng = lab.seedStreams(seed), s = model.init(p, rng);
    const n0 = [0, 1, 2].map((v) => count(s.grid, v));
    for (let i = 0; i < 50 && s.status === "running"; i++) {
      model.step(s, rng);
      assert.deepEqual([0, 1, 2].map((v) => count(s.grid, v)), n0);
      assert.equal(s.grid.length, 900);
      assert.ok(s.grid.every((v) => v === 0 || v === 1 || v === 2));
    }
  }
});

test("same seed and parameters give the same trajectory", () => {
  const p = defaults(model, { size: 40, threshold: 0.45, seed: 11 });
  const a = run(lab, p, 100), b = run(lab, p, 100);
  assert.equal(lab.hashArray(a.grid), lab.hashArray(b.grid));
  assert.equal(a.totalMoves, b.totalMoves);
});

test("threshold 0: nobody is unsatisfied, nobody moves", () => {
  const p = defaults(model, { size: 30, threshold: 0, seed: 3 });
  const s = run(lab, p, 10);
  assert.equal(s.totalMoves, 0);
  assert.equal(s.status, "converged");
  assert.deepEqual([...s.grid], [...s.initialGrid]);
});

test("no vacancy: unsatisfied agents cannot move, run is stuck", () => {
  const p = defaults(model, { size: 20, vacancy: 0, threshold: 0.7, seed: 4 });
  const s = run(lab, p, 10);
  assert.equal(s.totalMoves, 0);
  assert.equal(s.status, "stuck");
  assert.deepEqual([...s.grid], [...s.initialGrid]);
});

test("each agent moves at most once per step", () => {
  const p = defaults(model, { size: 30, threshold: 0.9, vacancy: 0.3, seed: 5 });
  const rng = lab.seedStreams(5), s = model.init(p, rng);
  const before = s.grid.slice();
  let unsatisfied = 0;
  for (let i = 0; i < before.length; i++) if (before[i] && !model.explain(s, i).satisfied) unsatisfied++;
  model.step(s, rng);
  assert.ok(s.lastMoves <= unsatisfied);
});

test("metrics match hand-computed values", () => {
  // Corner A has neighbours A(right), B(below), A(diag) -> 2/3.
  const s = fromRows(model, `
    AA.B
    BA.B
    ....
    ..AA`, 0.5);
  const e = model.explain(s, 0);
  assert.equal(e.same, 2); assert.equal(e.other, 1); assert.ok(e.satisfied);
  assert.equal(JSON.stringify(e.neighbourhood), "[[-1,-1,-1],[-1,1,1],[-1,2,1]]");
  const b = model.explain(s, 4); // B at (0,1): neighbours A, A, A -> 0/3
  assert.equal(b.same, 0); assert.equal(b.other, 3); assert.equal(b.satisfied, false);
  const m = model.measure(s);
  assert.equal(m.agents, 8);
  const ratios = [];
  for (let i = 0; i < 16; i++) { const x = model.explain(s, i); if (x.group && x.ratio !== null) ratios.push(x.ratio); }
  assert.ok(Math.abs(m.similarity - ratios.reduce((a, b) => a + b) / ratios.length) < 1e-12);
  assert.equal(m.unsatisfied, ratios.filter((r) => r < 0.5).length);
});

test("isolated agent with no occupied neighbours is satisfied", () => {
  const s = fromRows(model, `
    A..
    ...
    ..B`, 1);
  assert.equal(model.explain(s, 0).satisfied, true);
  assert.equal(model.measure(s).unsatisfied, 0);
});

test("mixed-edge share counts each pair once", () => {
  const s = fromRows(model, `
    AB
    ..`, 0.5);
  assert.equal(model.measure(s).mixedEdgeShare, 1);
  const t = fromRows(model, `
    AA
    AB`, 0.5);
  // pairs: A-A (row), A-A (col), A-B (diag), A-B (row2), A-B (col), A-A (anti-diag) -> 3 mixed of 6
  assert.equal(model.measure(t).mixedEdgeShare, 0.5);
});

test("status rules: converged, max-steps, live threshold update resumes", () => {
  const p = defaults(model, { size: 30, threshold: 0.95, maxSteps: 5, seed: 2 });
  const s = run(lab, p);
  assert.equal(s.status, "max-steps");
  assert.equal(s.t, 5);
  model.update(s, "threshold", 0);
  assert.equal(s.status, "converged");
  assert.throws(() => model.update(s, "size", 10), /needs a reset/);
});

test("step does not use the init stream", () => {
  const p = defaults(model, { size: 20, threshold: 0.5, seed: 9 });
  const rng = lab.seedStreams(9), s = model.init(p, rng);
  let initCalls = 0;
  const guarded = { init: () => { initCalls++; return 0; }, dynamics: rng.dynamics };
  for (let i = 0; i < 5; i++) model.step(s, guarded);
  assert.equal(initCalls, 0);
});

test("each agent re-checks at its turn: some listed agents end up satisfied and stay", () => {
  const p = defaults(model, { size: 50, threshold: 0.5, seed: 1 });
  const rng = lab.seedStreams(1), s = model.init(p, rng);
  const unsatisfiedAtStart = model.measure(s).unsatisfied;
  model.step(s, rng);
  assert.ok(unsatisfiedAtStart > 0);
  assert.ok(s.lastMoves < unsatisfiedAtStart, `${s.lastMoves} moves of ${unsatisfiedAtStart}`);
});
