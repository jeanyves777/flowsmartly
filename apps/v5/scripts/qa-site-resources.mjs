/** Diagnostic export sweep; unthrottled local timings are not field Core Web Vitals. */
import { createRequire } from "node:module";
import fs from "node:fs";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const args = process.argv.slice(2);
const option = (key, fallback) =>
  args.includes(key) ? args[args.indexOf(key) + 1] : fallback;
const origin = option("--origin", "http://127.0.0.1:3000");
const out = option("--out", "docs/premium-home/site-operations");
fs.mkdirSync(out, { recursive: true });
const xml = await (await fetch(origin + "/sitemap.xml")).text();
const routes = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(
  (m) => new URL(m[1]).pathname,
);
assert(routes.length > 0);
const b = await chromium.launch({
  executablePath: option("--executable", "/usr/bin/chromium"),
  args: ["--no-sandbox"],
});
const rows = [];
try {
  for (const route of routes) {
    const c = await b.newContext({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    const p = await c.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(String(e)));
    const session = await c.newCDPSession(p);
    await session.send("Performance.enable");
    await session.send("Network.enable");
    await session.send("Network.setCacheDisabled", { cacheDisabled: true });
    const response = await p.goto(origin + route, { waitUntil: "networkidle" });
    await session.send("HeapProfiler.collectGarbage");
    const metrics = Object.fromEntries(
      (await session.send("Performance.getMetrics")).metrics.map((m) => [
        m.name,
        m.value,
      ]),
    );
    const data = await p.evaluate(() => {
      const nav = performance.getEntriesByType("navigation")[0];
      const resources = performance.getEntriesByType("resource");
      return {
        domContentLoadedMs: nav?.domContentLoadedEventEnd,
        loadMs: nav?.loadEventEnd,
        transferBytes:
          (nav?.transferSize ?? 0) +
          resources.reduce((n, r) => n + r.transferSize, 0),
        resourceCount: resources.length,
        activePages: document.querySelectorAll('[data-premium-public="true"]')
          .length,
        domNodes: document.querySelectorAll("*").length,
        overflow: document.documentElement.scrollWidth > innerWidth,
        playingVideos: Array.from(document.querySelectorAll("video")).filter(
          (v) => !v.paused,
        ).length,
      };
    });
    rows.push({
      route,
      status: response.status(),
      ...data,
      heapBytes: metrics.JSHeapUsedSize,
      errors,
    });
    fs.writeFileSync(
      out + "/site-resources.json",
      JSON.stringify(
        {
          method:
            "55-route fresh-context mobile sweep, cache disabled; unthrottled diagnostic timings and post-GC Chromium JS heap, not process RAM or field CWV",
          results: rows,
        },
        null,
        2,
      ),
    );
    assert.equal(response.status(), 200);
    assert.equal(errors.length, 0);
    assert.equal(data.activePages, 1);
    assert.equal(data.overflow, false);
    await c.close();
    console.log("PASS", route);
  }
} finally {
  await b.close();
}
