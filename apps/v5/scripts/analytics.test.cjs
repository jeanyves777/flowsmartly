/* global __dirname */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
function browser({
  search = "?utm_source=google&utm_campaign=launch&gclid=secret",
  referrer = "https://www.google.com/search?q=private",
  stored = {},
  blocked = false,
  gpc = false,
} = {}) {
  const data = new Map(Object.entries(stored)),
    listeners = new Map();
  let deny = blocked;
  const localStorage = {
    getItem(k) {
      if (deny) throw Error("blocked");
      return data.get(k) ?? null;
    },
    setItem(k, v) {
      if (deny) throw Error("blocked");
      data.set(k, v);
    },
    removeItem(k) {
      if (deny) throw Error("blocked");
      data.delete(k);
    },
  };
  const add = (k, f) => {
    if (!listeners.has(k)) listeners.set(k, new Set());
    listeners.get(k).add(f);
  };
  const remove = (k, f) => listeners.get(k)?.delete(f);
  const window = {
    location: { search, pathname: "/product", hostname: "flowsmartly.com" },
    addEventListener: add,
    removeEventListener: remove,
  };
  const document = {
    referrer,
    visibilityState: "visible",
    addEventListener: add,
    removeEventListener: remove,
  };
  const navigator = { globalPrivacyControl: gpc };
  const context = vm.createContext({
    exports: {},
    require: () => ({ Platform: { OS: "web" } }),
    window,
    document,
    navigator,
    localStorage,
    URL,
    URLSearchParams,
    Date,
    console: { info() {} },
    Map,
    Set,
  });
  const code = ts.transpileModule(
    fs.readFileSync(path.join(__dirname, "../src/lib/analytics.ts"), "utf8"),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    },
  ).outputText;
  vm.runInContext(code, context);
  return {
    a: context.exports,
    data,
    window,
    document,
    navigator,
    emit: (k, e) => listeners.get(k)?.forEach((f) => f(e)),
    block: (v) => {
      deny = v;
    },
  };
}
test("first touch survives initialization; optional storage waits for consent and marketing fields stay gated", () => {
  const { a, data } = browser();
  const events = [];
  a.setAnalyticsSink((e, v) => events.push({ e, v }));
  a.pageView("/product");
  const stop = a.synchronizeConsent();
  assert.equal(data.size, 0);
  a.setConsentPreferences({ analytics: true, marketing: false });
  assert.equal(events.length, 1);
  assert.equal(events[0].v.source, "google");
  assert.equal(events[0].v.referrer, "https://www.google.com");
  assert.equal(events[0].v.gclid, null);
  assert.equal(events[0].v.campaign, null);
  assert.equal(JSON.parse(data.get("fs.attribution.v1")).campaign, null);
  stop();
});
test("rejection drops the queue, attribution and later replay", () => {
  const { a, data } = browser();
  a.pageView("/");
  a.setConsent("denied");
  assert.equal(a.pendingEvents().length, 0);
  assert.equal(a.getAttribution(), null);
  assert.equal(data.has("fs.attribution.v1"), false);
  a.track("denied");
  a.setConsent("granted");
  const events = [];
  a.setAnalyticsSink((e) => events.push(e));
  assert.equal(events.length, 0);
});
test("marketing opt-in includes bounded campaign fields, withdrawal removes them", () => {
  const { a, data } = browser();
  a.pageView("/");
  a.setConsent("granted");
  assert.equal(a.getAttribution().gclid, "secret");
  a.setConsentPreferences({ analytics: true, marketing: false });
  assert.equal(a.getAttribution().gclid, null);
  assert.equal(JSON.parse(data.get("fs.attribution.v1")).gclid, null);
});
test("GPC overrides saved marketing permission", () => {
  const { a } = browser({ gpc: true });
  a.pageView("/");
  a.setConsent("granted");
  assert.equal(a.getConsentPreferences().marketing, false);
  assert.equal(a.getAttribution().campaign, null);
});
test("cross-tab withdrawal updates cached consent and clears optional data", () => {
  const b = browser();
  const stop = b.a.synchronizeConsent();
  b.a.setConsent("granted");
  b.a.pageView("/");
  b.data.set(
    "fs.consent.v1",
    JSON.stringify({
      necessary: true,
      analytics: false,
      marketing: false,
      at: Date.now(),
      version: 1,
    }),
  );
  b.emit("storage", { key: "fs.consent.v1" });
  assert.equal(b.a.getConsent(), "denied");
  assert.equal(b.data.has("fs.attribution.v1"), false);
  stop();
});
test("blocked browser storage never breaks consent or tracking", () => {
  const b = browser({ blocked: true });
  assert.equal(b.a.getConsent(), "unknown");
  b.a.pageView("/");
  b.a.setConsent("granted");
  assert.equal(b.a.getConsent(), "granted");
  b.a.resetConsent();
  assert.equal(b.a.getConsent(), "unknown");
});
test("expired, future and malformed consent asks again; attribution is not immortal", () => {
  for (const at of [Date.now() - 366 * 864e5, Date.now() + 864e5, "invalid"]) {
    const b = browser({
      stored: {
        "fs.consent.v1": JSON.stringify({
          analytics: true,
          marketing: true,
          at,
          version: 1,
        }),
      },
    });
    assert.equal(b.a.getConsent(), "unknown");
  }
  const b = browser({
    stored: {
      "fs.attribution.v1": JSON.stringify({ at: Date.now() - 366 * 864e5 }),
    },
  });
  b.a.setConsent("granted");
  assert.equal(b.a.getAttribution(), null);
  assert.equal(b.data.has("fs.attribution.v1"), false);
});
test("events and debug history are bounded; provider errors do not break controls", () => {
  const { a } = browser();
  for (let i = 0; i < 250; i++) a.track("event");
  assert.equal(a.pendingEvents().length, 200);
  a.setConsent("granted");
  assert.doesNotThrow(() =>
    a.setAnalyticsSink(() => {
      throw Error("provider failed");
    }),
  );
  assert.doesNotThrow(() => a.track("event"));
  a.installDebugSink();
  for (let i = 0; i < 250; i++) a.track("event");
  assert.equal(a.deliveredEvents().length, 200);
  a.resetConsent();
  assert.equal(a.deliveredEvents().length, 0);
});
test("event properties do not expose entered personal information or URL queries", () => {
  const { a } = browser();
  a.track("example", {
    email: "private@example.com",
    prompt: "private",
    path: "/pricing?token=secret",
    destination: "https://example.com/path?secret=1",
    count: Infinity,
  });
  const p = a.pendingEvents()[0].props;
  assert.equal(p.email, undefined);
  assert.equal(p.prompt, undefined);
  assert.equal(p.path, "/pricing");
  assert.equal(p.destination, "https://example.com/path");
  assert.equal(p.count, null);
});
test("referrer classification respects domain boundaries and first touch", () => {
  for (const [referrer, source, medium] of [
    ["https://google.evil.example/", "google.evil.example", "referral"],
    ["https://perplexity.ai/search", "perplexity", "organic"],
    ["https://l.instagram.com/", "instagram", "social"],
  ]) {
    const b = browser({ search: "", referrer });
    b.a.setConsent("granted");
    const v = b.a.captureAttribution();
    assert.equal(v.source, source);
    assert.equal(v.medium, medium);
    b.window.location.search = "?utm_source=different";
    assert.equal(b.a.captureAttribution().source, source);
  }
});
