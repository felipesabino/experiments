// Statistical checks over many seeds. Tolerances come from the spread of 20 seeds
// (measured 2026-12-09, 40×40, vacancy 0.1): θ=0 0.482–0.511, θ=0.3 0.729–0.779, θ=0.5 0.855–0.894.
// They check qualitative behaviour, not one lucky seed.
import test from "node:test";
import assert from "node:assert/strict";
import { loadLab, defaults, run } from "./load.mjs";

const lab = loadLab();
const SEEDS = Array.from({ length: 20 }, (_, i) => i + 1);
const finalSimilarity = (threshold, seed, over = {}) =>
  lab.model.measure(run(lab, defaults(lab.model, { size: 40, threshold, seed, ...over }))).similarity;
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

test("random placement: mean similarity ≈ share of own group (≈ 0.5)", () => {
  const xs = SEEDS.map((seed) => lab.model.measure(lab.model.init(defaults(lab.model, { size: 40, seed }), lab.seedStreams(seed))).similarity);
  assert.ok(Math.abs(mean(xs) - 0.5) < 0.02, `mean ${mean(xs)}`);
});

test("random placement with 20% group A: mean similarity ≈ 0.2²+0.8² weighted ≈ 0.68", () => {
  // Agent-weighted expectation: a·a + (1−a)·(1−a) = 0.04 + 0.64.
  const xs = SEEDS.map((seed) => lab.model.measure(lab.model.init(defaults(lab.model, { size: 40, shareA: 0.2, seed }), lab.seedStreams(seed))).similarity);
  assert.ok(Math.abs(mean(xs) - 0.68) < 0.02, `mean ${mean(xs)}`);
});

test("θ = 0.3 raises similarity well above random in every seed", () => {
  const xs = SEEDS.map((s) => finalSimilarity(0.3, s));
  assert.ok(Math.min(...xs) > 0.65, `min ${Math.min(...xs)}`);
});

test("higher θ gives higher final similarity (paired seeds)", () => {
  const wins = SEEDS.filter((s) => finalSimilarity(0.5, s) > finalSimilarity(0.3, s)).length;
  assert.ok(wins >= 18, `${wins}/20`);
});
