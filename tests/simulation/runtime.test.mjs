// Tests the worker protocol in node by driving simWorkerMain with a fake `self`.
// Covers speed independence (chunked stepping), batch rows vs single runs, and error reports.
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { read } from "./load.mjs";

function boot(modelSource = null) {
  const ctx = vm.createContext({ URL, Blob: class {}, setTimeout, clearTimeout });
  vm.runInContext(read("lab/rng.js"), ctx);
  vm.runInContext(read("01-segregation/model.js"), ctx);
  vm.runInContext(read("lab/runtime.js"), ctx);
  const factory = modelSource ? vm.runInContext(`(${modelSource})`, ctx) : vm.runInContext("segregationModel", ctx);
  const lib = vm.runInContext("({ seedStreams, hashArray })", ctx);
  const out = [];
  const self = { postMessage: (m) => out.push(m) };
  vm.runInContext("simWorkerMain", ctx)(self, factory, lib, 0);
  let id = 1;
  const call = (type, payload = {}) => { const my = id++; self.onmessage({ data: { id: my, type, ...payload } }); return out.find((m) => m.id === my); };
  return { out, call, ctx };
}

const params = { size: 30, vacancy: 0.1, shareA: 0.5, threshold: 0.5, maxSteps: 1000 };

test("worker reports ready with the parameter definitions", () => {
  const { out } = boot();
  assert.equal(out[0].ready, true);
  assert.equal(out[0].modelId, "schelling-random-relocation");
  assert.ok(out[0].params.threshold.live);
});

test("speed independence: 1 call of 40 steps equals 40 calls of 1 step", () => {
  const a = boot(), b = boot();
  a.call("init", { params, seed: 5 }); b.call("init", { params, seed: 5 });
  const ra = a.call("step", { n: 40 });
  let rb;
  for (let i = 0; i < 40; i++) rb = b.call("step", { n: 1 });
  assert.equal(ra.gridHash, rb.gridHash);
  assert.equal(ra.t, rb.t);
  assert.equal(ra.history.length, ra.t);
});

test("inspect and distribution do not change the trajectory", () => {
  const a = boot(), b = boot();
  a.call("init", { params, seed: 6 }); b.call("init", { params, seed: 6 });
  a.call("step", { n: 3 }); b.call("step", { n: 3 });
  for (let c = 0; c < 900; c += 37) b.call("inspect", { cell: c });
  b.call("distribution");
  assert.equal(a.call("step", { n: 20 }).gridHash, b.call("step", { n: 20 }).gridHash);
});

test("a batch run gives the same end state as the interactive run", () => {
  const a = boot();
  a.call("init", { params, seed: 8 });
  const inter = a.call("step", { n: 10000 });
  const { row } = a.call("run", { params, seed: 8 });
  assert.equal(row.gridHash, inter.gridHash);
  assert.equal(row.steps, inter.t);
  assert.equal(row.status, inter.status);
});

test("a live threshold update applies and is reported", () => {
  const a = boot();
  a.call("init", { params: { ...params, threshold: 0.9, maxSteps: 3 }, seed: 1 });
  assert.equal(a.call("step", { n: 10 }).status, "max-steps");
  const r = a.call("update", { key: "threshold", value: 0 });
  assert.equal(r.status, "converged");
  assert.equal(a.call("update", { key: "size", value: 10 }).ok, false);
});

test("runtime errors in model code are reported with a line", () => {
  const src = `function broken() {
  return {
    init() { return { status: "running" }; },
    step() { null.x; },
    measure() { return {}; },
  };
}`;
  const a = boot(src);
  a.call("init", { params, seed: 1 });
  const r = a.call("step", { n: 1 });
  assert.equal(r.ok, false);
  assert.match(r.error.message, /null/);
  assert.equal(r.error.line, 4);
});

test("a model without init is rejected at start", () => {
  const { out } = boot("function m() { return { step() {}, measure() {} }; }");
  assert.equal(out[0].ok, false);
  assert.match(out[0].error.message, /init/);
});

test("worker source wraps the model and keeps line offsets", () => {
  const { ctx } = boot();
  const { code, lineOffset } = vm.runInContext("SimLab.workerSource('function m(){\\n return 1;\\n}')", ctx);
  assert.equal(code.split("\n")[lineOffset], "function m(){");
  assert.match(code, /Math\.random = /);
});
