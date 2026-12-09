// Simulation lab runtime: runs model source inside a blob Web Worker, never on the page.
// Classic script; needs rng.js loaded first. Sets the global `SimLab`.
//
// Why a blob worker: on file:// Chrome blocks module scripts and file-based workers.
// Isolation limits (see docs/experiments/simulation/DECISIONS.md): the worker hides network
// and storage APIs and Math.random, and a watchdog terminates it when a call takes too long.
// It is not a security boundary against hostile code.

/**
 * Worker entry point. It runs inside the worker, and the node tests call it directly
 * with a fake `self`. It receives `factory`, the model function, plus the rng helpers.
 */
function simWorkerMain(self, factory, lib, lineOffset) {
  "use strict";
  const send = (msg, transfer) => self.postMessage(msg, transfer || []);
  const lineOf = (err) => {
    const m = /:(\d+):(\d+)\)?\s*$/m.exec(String(err && err.stack ? err.stack.split("\n").slice(1).join("\n") : ""));
    return m ? Math.max(1, +m[1] - lineOffset) : null;
  };
  const fail = (id, err) => send({ id, ok: false, error: { kind: "runtime", message: String(err && err.message || err), line: lineOf(err) } });

  let model;
  try {
    model = factory();
    for (const fn of ["init", "step", "measure"]) if (typeof model[fn] !== "function") throw new Error(`The model must return a "${fn}" function`);
  } catch (err) {
    send({ id: 0, ok: false, fatal: true, error: { kind: "runtime", message: String(err && err.message || err), line: lineOf(err) } });
    return;
  }

  const describeParams = () => JSON.parse(JSON.stringify(model.params || {}));
  let state = null, rng = null;

  const snapshot = (history) => {
    const grid = state.grid.slice();
    return { t: state.t, status: state.status, metrics: model.measure(state), history, grid, initialGrid: state.initialGrid ? state.initialGrid.slice() : null, gridHash: lib.hashArray(state.grid) };
  };

  function runOne(params, seed, returnGrid) {
    const started = Date.now();
    const r = lib.seedStreams(seed);
    const s = model.init(params, r);
    while (s.status === "running") model.step(s, r);
    const row = { seed, ...model.measure(s), status: s.status, steps: s.t, gridHash: lib.hashArray(s.grid), ms: Date.now() - started };
    if (returnGrid) row.grid = Array.from(s.grid);
    return row;
  }

  self.onmessage = (ev) => {
    const { id, type } = ev.data || {};
    try {
      if (type === "init") {
        rng = lib.seedStreams(ev.data.seed);
        state = model.init(ev.data.params, rng);
        const snap = snapshot([model.measure(state)]);
        send({ id, ok: true, ...snap }, [snap.grid.buffer]);
      } else if (type === "step") {
        const history = [];
        for (let i = 0; i < ev.data.n && state.status === "running"; i++) {
          model.step(state, rng);
          history.push(model.measure(state));
        }
        const snap = snapshot(history);
        send({ id, ok: true, ...snap }, [snap.grid.buffer]);
      } else if (type === "update") {
        if (typeof model.update === "function") model.update(state, ev.data.key, ev.data.value);
        else state.p[ev.data.key] = ev.data.value;
        const snap = snapshot([]);
        send({ id, ok: true, ...snap }, [snap.grid.buffer]);
      } else if (type === "inspect") {
        send({ id, ok: true, info: typeof model.explain === "function" ? model.explain(state, ev.data.cell) : null });
      } else if (type === "distribution") {
        send({ id, ok: true, bins: typeof model.distribution === "function" ? model.distribution(state) : null });
      } else if (type === "satisfaction") {
        const mask = new Uint8Array(state.grid.length);
        if (typeof model.explain === "function") for (let i = 0; i < mask.length; i++) if (state.grid[i]) mask[i] = model.explain(state, i).satisfied ? 1 : 2;
        send({ id, ok: true, mask }, [mask.buffer]);
      } else if (type === "run") {
        send({ id, ok: true, row: runOne(ev.data.params, ev.data.seed, ev.data.returnGrid) });
      } else {
        send({ id, ok: false, error: { kind: "protocol", message: `Unknown message type "${type}"` } });
      }
    } catch (err) {
      fail(id, err);
    }
  };
  send({ id: 0, ok: true, ready: true, modelId: model.id || "model", params: describeParams() });
}

const SimLab = (() => {
  const HIDDEN = ["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "importScripts", "indexedDB", "caches", "BroadcastChannel", "Worker", "SharedWorker"];

  /** Build the worker script around a model source (one function expression). */
  function workerSource(modelSource) {
    const prelude = [
      '"use strict";',
      `for (const k of ${JSON.stringify(HIDDEN)}) { try { Object.defineProperty(self, k, { value: undefined, configurable: false }); } catch (e) {} }`,
      'Math.random = () => { throw new Error("Math.random is not seeded. Use rng.dynamics() (or rng.init() in init)."); };',
      mulberry32.toString(), mixSeed.toString(), seedStreams.toString(), cyrb53.toString(), hashArray.toString(),
      simWorkerMain.toString(),
      "const __factory = (",
    ].join("\n");
    const lineOffset = prelude.split("\n").length;
    const tail = `\n);\nsimWorkerMain(self, __factory, { seedStreams, hashArray }, ${lineOffset});\n`;
    return { code: prelude + "\n" + modelSource + tail, lineOffset };
  }

  const hashSource = (src) => cyrb53(src).slice(0, 8);

  /** A model running in its own worker. Every call has a watchdog. */
  class ModelWorker {
    constructor(modelSource) {
      this.source = modelSource;
      this.hash = hashSource(modelSource);
      this.pending = new Map();
      this.nextId = 1;
      this.dead = false;
    }

    /** Resolves with { modelId, params } or rejects with { kind, message, line }. */
    start(timeoutMs = 3000) {
      const { code, lineOffset } = workerSource(this.source);
      this.url = URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
      this.worker = new Worker(this.url);
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => { this.terminate(); reject({ kind: "timeout", message: `The model did not start within ${timeoutMs / 1000} s.` }); }, timeoutMs);
        this.worker.onerror = (e) => {
          e.preventDefault();
          clearTimeout(timer);
          const err = { kind: "syntax", message: e.message, line: e.lineno ? Math.max(1, e.lineno - lineOffset) : null };
          this.terminate(err);
          reject(err);
        };
        this.worker.onmessage = (ev) => {
          const m = ev.data;
          if (m.id === 0) {
            clearTimeout(timer);
            if (m.ok) { this.modelId = m.modelId; this.params = m.params; resolve(m); }
            else { this.terminate(m.error); reject(m.error); }
            return;
          }
          const p = this.pending.get(m.id);
          if (!p) return;
          this.pending.delete(m.id);
          clearTimeout(p.timer);
          m.ok ? p.resolve(m) : p.reject(m.error);
        };
      });
    }

    /** Send one request. If no reply arrives in timeoutMs, terminate the worker. */
    call(type, payload = {}, timeoutMs = 2000) {
      if (this.dead) return Promise.reject({ kind: "dead", message: "The model worker was stopped. Reset to start it again." });
      const id = this.nextId++;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          const err = { kind: "timeout", message: `"${type}" took longer than ${timeoutMs / 1000} s, so the worker was stopped. Check for an endless loop.` };
          this.terminate(err);
        }, timeoutMs);
        this.pending.set(id, { resolve, reject, timer });
        this.worker.postMessage({ id, type, ...payload });
      });
    }

    terminate(err = { kind: "dead", message: "The model worker was stopped." }) {
      if (this.dead) return;
      this.dead = true;
      if (this.worker) this.worker.terminate();
      if (this.url) URL.revokeObjectURL(this.url);
      for (const p of this.pending.values()) { clearTimeout(p.timer); p.reject(err); }
      this.pending.clear();
    }
  }

  /**
   * Run a list of jobs [{ params, seed, ... }] in a fresh worker, one call per run.
   * A run that times out or throws goes to `failed`; the worker restarts and the batch goes on.
   * Returns a controller with `cancel()` and a `done` promise of { rows, failed, cancelled }.
   */
  function runBatch(modelSource, jobs, { runTimeoutMs = 10000, onProgress = () => {} } = {}) {
    let cancelled = false, worker = null;
    const rows = [], failed = [];
    const done = (async () => {
      for (let i = 0; i < jobs.length && !cancelled; i++) {
        if (!worker || worker.dead) {
          worker = new ModelWorker(modelSource);
          try { await worker.start(); } catch (err) { failed.push({ ...jobs[i], error: err }); for (const j of jobs.slice(i + 1)) failed.push({ ...j, error: err }); break; }
        }
        const job = jobs[i];
        try {
          const { row } = await worker.call("run", { params: job.params, seed: job.seed, returnGrid: !!job.returnGrid }, runTimeoutMs);
          rows.push({ ...job.tags, ...row });
        } catch (err) {
          if (cancelled) break;
          failed.push({ ...job.tags, seed: job.seed, error: err });
        }
        onProgress(i + 1, jobs.length, rows, failed);
      }
      if (worker) worker.terminate();
      return { rows, failed, cancelled };
    })();
    return { done, cancel() { cancelled = true; if (worker) worker.terminate({ kind: "cancelled", message: "Cancelled." }); } };
  }

  return { ModelWorker, runBatch, workerSource, hashSource };
})();
