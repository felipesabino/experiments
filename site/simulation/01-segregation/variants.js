// Example variants for Investigation D. Each one is the baseline source with a few exact
// text replacements, so "Compare with baseline" shows only the changed mechanism.
// applyVariant() fails loudly if the baseline text changes and a patch no longer matches.

const SEG_VARIANTS = [
  {
    id: "example-schelling-1971",
    name: "Example: Schelling 1971 relocation",
    description: "An unsatisfied household moves to the nearest empty home where it would be satisfied (Manhattan distance, random tie-break). If no such home exists, it stays. This is the move rule of Schelling (1971); the rest of the baseline is unchanged.",
    patches: [
      ['return { id: "schelling-random-relocation"', 'return { id: "schelling-1971-nearest-satisfying"'],
      ["  function step(state, rng) {", `  // Variant: index in \`empty\` of the nearest vacancy where the agent would be satisfied, or -1.
  function nearestSatisfying(state, cell, empty, rng) {
    const { size, grid } = state, me = grid[cell];
    const x = cell % size, y = (cell - x) / size;
    let best = Infinity, choices = [];
    for (let k = 0; k < empty.length; k++) {
      const d = empty[k], dx = d % size, dy = (d - dx) / size;
      const dist = Math.abs(dx - x) + Math.abs(dy - y);
      if (dist > best) continue;
      grid[d] = me; grid[cell] = 0; // try the move
      const ok = isSatisfied(state, d);
      grid[d] = 0; grid[cell] = me; // undo it
      if (!ok) continue;
      if (dist < best) { best = dist; choices = [k]; } else choices.push(k);
    }
    return choices.length ? choices[Math.floor(rng.dynamics() * choices.length)] : -1;
  }

  function step(state, rng) {`],
      [`      const k = Math.floor(rng.dynamics() * empty.length);
      const dest = empty[k];`, `      const k = nearestSatisfying(state, cell, empty, rng);
      if (k < 0) continue; // no satisfying vacancy: stay
      const dest = empty[k];`],
      ["so next step it moves to a random empty home.", "so next step it moves to the nearest empty home where it would be satisfied, or stays if there is none."],
    ],
  },
  {
    id: "example-mixed-thresholds",
    name: "Example: mixed thresholds",
    description: "Each household draws its own minimum from a uniform range of ±0.2 around θ at the start (clipped to 0–1) and keeps it when it moves. Changing θ during a run has no effect here; reset to apply it.",
    patches: [
      ['return { id: "schelling-random-relocation"', 'return { id: "schelling-mixed-thresholds"'],
      ["    return { p: { ...p }, size, grid, initialGrid: grid.slice(), t: 0,", `    // Variant: one threshold per household, drawn from the init stream after placement.
    const SPREAD = 0.2;
    const thr = new Float32Array(n);
    for (let i = 0; i < n; i++) if (grid[i]) thr[i] = Math.min(1, Math.max(0, p.threshold + (rng.init() * 2 - 1) * SPREAD));
    return { thr, p: { ...p }, size, grid, initialGrid: grid.slice(), t: 0,`],
      ["return total === 0 || same >= state.p.threshold * total - 1e-9;", "return total === 0 || same >= state.thr[cell] * total - 1e-9;"],
      ["      grid[cell] = 0;\n", "      grid[cell] = 0;\n      state.thr[dest] = state.thr[cell]; // the household keeps its threshold\n"],
      ["threshold: state.p.threshold, satisfied", "threshold: state.thr[cell], satisfied"],
      ["Math.round(state.p.threshold * 100)", "Math.round(state.thr[cell] * 100)", "all"],
    ],
  },
];

/** Apply a variant's patches to the baseline source. Throws if a patch does not match. */
function applyVariant(baseSource, variant) {
  let src = baseSource;
  for (const [find, replace, all] of variant.patches) {
    if (!src.includes(find)) throw new Error(`Variant "${variant.name}": baseline text not found: ${find.slice(0, 60)}`);
    src = all ? src.split(find).join(replace) : src.replace(find, () => replace);
  }
  return src;
}
