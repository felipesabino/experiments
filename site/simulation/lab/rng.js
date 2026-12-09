// Seeded random streams and a source hash for the Simulation lab.
// Classic script (the site must open from file://). The worker runtime copies these
// functions into the worker by their source text, so keep them self-contained.

/** Mulberry32: small, fast, seeded PRNG. Returns floats in [0, 1). */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Mix a seed and a salt into an independent 32-bit stream seed (splitmix32 finaliser). */
function mixSeed(seed, salt) {
  let z = (Math.imul(seed | 0, 0x9e3779b1) + Math.imul(salt | 0, 0x85ebca6b)) | 0;
  z = Math.imul(z ^ (z >>> 16), 0x21f0aaad);
  z = Math.imul(z ^ (z >>> 15), 0x735a2d97);
  return (z ^ (z >>> 15)) >>> 0;
}

/**
 * One seed gives independent named streams. `init` places agents, `dynamics` drives
 * order and choices. Rendering must never call either.
 * @param {number} seed
 * @returns {{init: () => number, dynamics: () => number, seed: number}}
 */
function seedStreams(seed) {
  return { seed, init: mulberry32(mixSeed(seed, 1)), dynamics: mulberry32(mixSeed(seed, 2)) };
}

/** cyrb53 string hash (public domain, bryc). Returns 14 hex chars; the UI shows the first 8. */
function cyrb53(str, seed = 0) {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, "0");
}

/** Hash of a typed array's contents, for "same grid?" checks. */
function hashArray(arr) {
  return cyrb53(Array.prototype.join.call(arr, ""));
}
