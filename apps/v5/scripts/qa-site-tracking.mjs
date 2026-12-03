import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const args = process.argv.slice(2);
const option = (key, fallback) =>
  args.includes(key) ? args[args.indexOf(key) + 1] : fallback;
const origin = option("--origin", "http://127.0.0.1:3000");
const out = option("--out", "docs/premium-home/site-operations");
const b = await chromium.launch({
  executablePath: option("--executable", "/usr/bin/chromium"),
  args: ["--no-sandbox"],
});
const results = [];
try {
  const c = await b.newContext({
    viewport: { width: 1536, height: 1000 },
    reducedMotion: "reduce",
  });
  await c.addInitScript(() => localStorage.setItem("fs.analytics.debug", "1"));
  const p = await c.newPage();
  const errors = [],
    requests = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  p.on("request", (r) => requests.push({ url: r.url(), method: r.method() }));
  await p.goto(
    origin + "/?utm_source=google&utm_campaign=launch&gclid=private",
    { waitUntil: "networkidle" },
  );
  await p.waitForFunction(() => window.__fsAnalytics?.browserResources);
  assert.equal(
    await p.evaluate(() => localStorage.getItem("fs.attribution.v1")),
    null,
  );
  await p
    .getByRole("button", { name: "Choose which cookies to allow", exact: true })
    .click();
  await p.getByRole("switch", { name: "Analytics", exact: true }).click();
  await p.getByRole("button", { name: "Save choices", exact: true }).click();
  let data = await p.evaluate(() => ({
    prefs: window.__fsAnalytics.getConsentPreferences(),
    attr: window.__fsAnalytics.getAttribution(),
    events: window.__fsAnalytics.deliveredEvents(),
  }));
  assert(data.prefs.analytics && !data.prefs.marketing);
  assert.equal(data.attr.campaign, null);
  assert.equal(data.attr.gclid, null);
  assert(data.events.some((e) => e.name === "page_view"));
  await p.evaluate(() => window.dispatchEvent(new Event("pagehide")));
  assert(
    await p.evaluate(() =>
      window.__fsAnalytics
        .deliveredEvents()
        .some((e) => e.name === "public_performance"),
    ),
  );
  const scroll = p.getByTestId("public-page-scroll");
  await scroll.evaluate((e) => {
    e.scrollTop = 1400;
  });
  await p.waitForTimeout(500);
  const before = await scroll.evaluate((e) => e.scrollTop);
  await p
    .getByRole("banner")
    .getByRole("link", { name: "Pricing", exact: true })
    .click();
  await p.waitForURL("**/pricing");
  await p.waitForTimeout(300);
  assert.equal(await p.locator('[data-premium-public="true"]').count(), 1);
  await p.goBack();
  await p.waitForURL("**/?utm_source=google&utm_campaign=launch&gclid=private");
  await p.waitForTimeout(700);
  const after = await p
    .getByTestId("public-page-scroll")
    .evaluate((e) => e.scrollTop);
  assert(Math.abs(before - after) < 20, `Scroll ${before} -> ${after}`);
  const second = await c.newPage();
  await second.goto(origin + "/legal/cookies", { waitUntil: "networkidle" });
  await second
    .getByRole("button", {
      name: "Withdraw consent and clear the stored choice",
      exact: true,
    })
    .click();
  await p.waitForFunction(
    () => window.__fsAnalytics.getConsent() === "unknown",
  );
  assert.equal(
    await p.evaluate(() => localStorage.getItem("fs.attribution.v1")),
    null,
  );
  assert.equal(
    await p.evaluate(() => window.__fsAnalytics.deliveredEvents().length),
    0,
  );
  assert.equal(
    await p.evaluate(() => window.__fsAnalytics.performanceSnapshot().lcpMs),
    null,
  );
  assert.equal((await c.cookies()).length, 0);
  results.push({
    categoryConsent: true,
    attributionGated: true,
    performanceConsent: true,
    crossTabWithdrawal: true,
    scrollBefore: before,
    scrollAfter: after,
    singleActiveScreen: true,
    errors,
    externalRequests: requests.filter((r) => !r.url.startsWith(origin)),
    mutations: requests.filter(
      (r) => !["GET", "HEAD", "OPTIONS"].includes(r.method),
    ),
  });
  assert.equal(errors.length, 0);
  assert.equal(results[0].mutations.length, 0);
  assert.equal(results[0].externalRequests.length, 0);
  await c.close();
  const g = await b.newContext();
  await g.addInitScript(() => {
    Object.defineProperty(navigator, "globalPrivacyControl", { value: true });
    localStorage.setItem("fs.analytics.debug", "1");
  });
  const gp = await g.newPage();
  await gp.goto(origin + "/?gclid=private", { waitUntil: "networkidle" });
  await gp
    .getByRole("button", { name: "Accept all cookies", exact: true })
    .click();
  assert.equal(
    await gp.evaluate(
      () => window.__fsAnalytics.getConsentPreferences().marketing,
    ),
    false,
  );
  assert.equal(
    await gp.evaluate(() => window.__fsAnalytics.getAttribution()?.gclid),
    null,
  );
  results.push({ gpcOverridesMarketing: true });
  await g.close();
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(
    out + "/tracking-browser.json",
    JSON.stringify(results, null, 2),
  );
  console.log(
    "PASS consent, attribution, cross-tab withdrawal, telemetry, scroll restoration and GPC",
  );
} finally {
  await b.close();
}
