/* global __dirname */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
test("performance collection is consent-gated, bounded, scoped to its document and fully disposable", () => {
  let analytics = false,
    changed;
  const events = [],
    observers = [],
    listeners = new Map();
  let syncStopped = false;
  const add = (k, f) => listeners.set(k, f),
    remove = (k) => listeners.delete(k);
  class Observer {
    static supportedEntryTypes = [
      "largest-contentful-paint",
      "paint",
      "layout-shift",
      "longtask",
      "event",
    ];
    constructor(callback) {
      this.callback = callback;
      observers.push(this);
    }
    observe(options) {
      this.type = options.type;
    }
    disconnect() {
      this.disconnected = true;
    }
    emit(entries) {
      this.callback({ getEntries: () => entries });
    }
  }
  const window = {
    location: { pathname: "/product" },
    addEventListener: add,
    removeEventListener: remove,
  };
  const document = {
    visibilityState: "visible",
    addEventListener: add,
    removeEventListener: remove,
  };
  const api = {
    getConsentPreferences: () => ({ analytics }),
    onConsentChange: (fn) => {
      changed = fn;
      return () => {
        changed = null;
      };
    },
    synchronizeConsent: () => () => {
      syncStopped = true;
    },
    track: (name, props) => events.push({ name, props }),
  };
  const context = vm.createContext({
    exports: {},
    require: (name) => name === "react-native" ? {Platform:{OS:"web"}} : api,
    window,
    document,
    PerformanceObserver: Observer,
    performance: {
      getEntriesByType: () => [{ startTime: 0, responseStart: 15 }],
    },
  });
  const code = ts.transpileModule(
    fs.readFileSync(
      path.join(__dirname, "../src/lib/public-performance.ts"),
      "utf8",
    ),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    },
  ).outputText;
  vm.runInContext(code, context);
  const a = context.exports;
  const stop = a.startPublicPerformance();
  assert.equal(observers.length, 0);
  analytics = true;
  changed({ analytics });
  assert.equal(observers.length, 5);
  const emit = (type, entries) =>
    observers.find((o) => o.type === type).emit(entries);
  emit("largest-contentful-paint", [{ startTime: 250 }]);
  emit("paint", [{ name: "first-contentful-paint", startTime: 100 }]);
  emit("layout-shift", [
    { startTime: 1000, value: 0.1 },
    { startTime: 1200, value: 0.2 },
    { startTime: 8000, value: 0.5 },
    { startTime: 8500, value: 0.9, hadRecentInput: true },
  ]);
  emit("longtask", [{ duration: 75 }]);
  emit("event", [{ duration: 96, interactionId: 7 }]);
  window.location.pathname = "/resources";
  listeners.get("pagehide")();
  assert.equal(events.length, 1);
  assert.equal(events[0].props.path, "/product");
  assert.equal(events[0].props.cls, 0.5);
  assert.equal(events[0].props.blocking_ms, 25);
  assert.equal(events[0].props.longest_interaction_ms, 96);
  assert.equal(events[0].props.lcp_ms, 250);
  assert.equal(events[0].props.ttfb_ms, 15);
  listeners.get("pagehide")();
  assert.equal(events.length, 1);
  analytics = false;
  changed({ analytics });
  assert(observers.every((o) => o.disconnected));
  assert.equal(a.publicPerformanceSnapshot().lcpMs, null);
  listeners.get("pagehide")();
  assert.equal(events.length, 1);
  stop();
  assert.equal(listeners.size, 0);
  assert.equal(changed, null);
  assert(syncStopped);
});

test("native runtime does not touch browser globals", () => {
  const context = vm.createContext({exports:{},window:{},require:(name)=>name === "react-native" ? {Platform:{OS:"ios"}} : {}});
  const code=ts.transpileModule(fs.readFileSync(path.join(__dirname,"../src/lib/public-performance.ts"),"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  vm.runInContext(code,context);
  assert.doesNotThrow(()=>context.exports.startPublicPerformance()());
});
