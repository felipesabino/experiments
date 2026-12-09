// Baseline Schelling-type segregation model.
// The whole model is this one function. The page shows its source text in the editor,
// runs it (or your edited copy) inside a Web Worker, and the tests load the same file.
//
// Contract the lab runtime relies on:
//   init(p, rng) -> state          rng = { init(), dynamics() }, both floats in [0, 1)
//   step(state, rng)               advances one step; must only use rng.dynamics
//   measure(state) -> metrics      pure; no randomness
//   explain(state, cell) -> info   pure; why this agent stays or moves
//   update(state, key, value)      live parameter change, or throws "needs reset"
//   state.status                   "running" | "converged" | "stuck" | "max-steps"
//   state.grid                     Int8Array, 0 = empty, 1 = group A, 2 = group B

function segregationModel() {
  "use strict";

  const params = {
    size: { default: 50, min: 10, max: 150, step: 1, live: false, group: "Initial conditions", label: "Grid size", unit: "cells per side", doc: "The city is size × size homes." },
    vacancy: { default: 0.1, min: 0, max: 0.9, step: 0.01, live: false, group: "Initial conditions", label: "Vacant homes", unit: "share", doc: "Exact share of homes that start empty." },
    shareA: { default: 0.5, min: 0.05, max: 0.95, step: 0.05, live: false, group: "Initial conditions", label: "Group A share", unit: "share of households", doc: "Exact share of households in group A (blue)." },
    threshold: { default: 0.3, min: 0, max: 1, step: 0.01, live: true, group: "Behaviour", label: "Minimum similar neighbours", unit: "share", doc: "A household is satisfied when at least this share of its occupied neighbours is in its own group." },
    maxSteps: { default: 1000, min: 1, max: 100000, step: 1, live: true, group: "Execution", label: "Max steps", unit: "steps", doc: "The run stops here if it has not settled." },
  };

  // Moore neighbourhood offsets (8 cells). Edges do not wrap.
  const OFFSETS = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];

  function init(p, rng) {
    const size = p.size, n = size * size;
    const empty = Math.round(n * p.vacancy);
    const groupA = Math.round((n - empty) * p.shareA);
    const grid = new Int8Array(n);
    for (let i = 0; i < n; i++) grid[i] = i < empty ? 0 : i < empty + groupA ? 1 : 2;
    // Fisher–Yates shuffle with the init stream: a uniformly random placement.
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rng.init() * (i + 1));
      const tmp = grid[i]; grid[i] = grid[j]; grid[j] = tmp;
    }
    return { p: { ...p }, size, grid, initialGrid: grid.slice(), t: 0, lastMoves: 0, totalMoves: 0, status: "running" };
  }

  function counts(state, cell) {
    const { size, grid } = state, me = grid[cell];
    const x = cell % size, y = (cell - x) / size;
    let same = 0, other = 0;
    for (const [dx, dy] of OFFSETS) {
      const X = x + dx, Y = y + dy;
      if (X < 0 || Y < 0 || X >= size || Y >= size) continue;
      const v = grid[Y * size + X];
      if (v === 0) continue;
      if (v === me) same++; else other++;
    }
    return { same, other };
  }

  // No occupied neighbours counts as satisfied. The epsilon keeps 1/3 >= 0.3333 stable.
  function isSatisfied(state, cell) {
    const { same, other } = counts(state, cell);
    const total = same + other;
    return total === 0 || same >= state.p.threshold * total - 1e-9;
  }

  function step(state, rng) {
    if (state.status !== "running") return;
    const { grid } = state;
    const unsatisfied = [], empty = [];
    for (let i = 0; i < grid.length; i++) {
      if (grid[i] === 0) empty.push(i);
      else if (!isSatisfied(state, i)) unsatisfied.push(i);
    }
    // Random sequential order.
    for (let k = unsatisfied.length - 1; k > 0; k--) {
      const j = Math.floor(rng.dynamics() * (k + 1));
      const tmp = unsatisfied[k]; unsatisfied[k] = unsatisfied[j]; unsatisfied[j] = tmp;
    }
    // Each agent acts at most once per step: skip cells that an agent moved into this step.
    const arrived = new Uint8Array(grid.length);
    let moved = 0;
    for (const cell of unsatisfied) {
      if (grid[cell] === 0 || arrived[cell] || empty.length === 0) continue;
      if (isSatisfied(state, cell)) continue; // neighbours changed earlier in this step
      const k = Math.floor(rng.dynamics() * empty.length);
      const dest = empty[k];
      grid[dest] = grid[cell];
      grid[cell] = 0;
      empty[k] = cell;
      arrived[dest] = 1;
      moved++;
    }
    state.t++;
    state.lastMoves = moved;
    state.totalMoves += moved;
    state.status = statusOf(state, moved);
  }

  function statusOf(state, moved) {
    let unsatisfied = 0;
    for (let i = 0; i < state.grid.length; i++) if (state.grid[i] && !isSatisfied(state, i)) unsatisfied++;
    if (unsatisfied === 0) return "converged";
    if (moved === 0) return "stuck";
    if (state.t >= state.p.maxSteps) return "max-steps";
    return "running";
  }

  function measure(state) {
    const { size, grid } = state;
    let agents = 0, unsatisfied = 0, simSum = 0, simCount = 0, mixed = 0, pairs = 0;
    for (let i = 0; i < grid.length; i++) {
      const g = grid[i];
      if (!g) continue;
      agents++;
      const { same, other } = counts(state, i), total = same + other;
      if (total) { simSum += same / total; simCount++; }
      if (!(total === 0 || same >= state.p.threshold * total - 1e-9)) unsatisfied++;
      // Count each neighbour pair once: right, and the three cells below.
      const x = i % size, y = (i - x) / size;
      for (const [dx, dy] of [[1, 0], [-1, 1], [0, 1], [1, 1]]) {
        const X = x + dx, Y = y + dy;
        if (X < 0 || Y < 0 || X >= size || Y >= size) continue;
        const v = grid[Y * size + X];
        if (!v) continue;
        pairs++;
        if (v !== g) mixed++;
      }
    }
    return {
      t: state.t,
      status: state.status,
      agents,
      unsatisfied,
      unsatisfiedShare: agents ? unsatisfied / agents : 0,
      similarity: simCount ? simSum / simCount : 0,
      mixedEdgeShare: pairs ? mixed / pairs : 0,
      moves: state.lastMoves,
      totalMoves: state.totalMoves,
    };
  }

  /** Histogram of individual similarity ratios (10 bins, agents with neighbours only). */
  function distribution(state) {
    const bins = new Array(10).fill(0);
    for (let i = 0; i < state.grid.length; i++) {
      if (!state.grid[i]) continue;
      const { same, other } = counts(state, i), total = same + other;
      if (total) bins[Math.min(9, Math.floor((same / total) * 10))]++;
    }
    return bins;
  }

  function explain(state, cell) {
    const { size, grid } = state;
    const x = cell % size, y = (cell - x) / size;
    const neighbourhood = [];
    for (let dy = -1; dy <= 1; dy++) {
      const row = [];
      for (let dx = -1; dx <= 1; dx++) {
        const X = x + dx, Y = y + dy;
        row.push(X < 0 || Y < 0 || X >= size || Y >= size ? -1 : grid[Y * size + X]);
      }
      neighbourhood.push(row);
    }
    if (!grid[cell]) return { cell, x, y, group: 0, neighbourhood, why: "An empty home. Any unsatisfied household may move here." };
    const { same, other } = counts(state, cell), total = same + other;
    const satisfied = isSatisfied(state, cell);
    const ratio = total ? same / total : null;
    const why = total === 0
      ? "No occupied neighbours. The model counts this as satisfied, so it stays."
      : satisfied
        ? `${same} of ${total} neighbours are like it (${Math.round(ratio * 100)}%). That meets the ${Math.round(state.p.threshold * 100)}% minimum, so it stays.`
        : `${same} of ${total} neighbours are like it (${Math.round(ratio * 100)}%). That is below the ${Math.round(state.p.threshold * 100)}% minimum, so next step it moves to a random empty home.`;
    return { cell, x, y, group: grid[cell], neighbourhood, same, other, ratio, threshold: state.p.threshold, satisfied, why };
  }

  function update(state, key, value) {
    if (!params[key]) throw new Error(`Unknown parameter "${key}"`);
    if (!params[key].live) throw new Error(`"${params[key].label}" needs a reset`);
    state.p[key] = value;
    if (state.status !== "running") state.status = statusOf(state, 1);
  }

  return { id: "schelling-random-relocation", params, init, step, measure, distribution, explain, update };
}
