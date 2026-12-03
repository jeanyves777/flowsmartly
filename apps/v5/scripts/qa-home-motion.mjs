import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const args = process.argv.slice(2);
const option = (key, fallback) =>
  args.includes(key) ? args[args.indexOf(key) + 1] : fallback;
const origin = option("--origin", "http://127.0.0.1:3000");
import assert from "node:assert/strict";
import fs from "node:fs";
const out = option("--out", "docs/premium-home/motion-verification");
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({
  executablePath: option("--executable", "/usr/bin/chromium"),
  args: ["--no-sandbox"],
});
const results = [];
try {
  for (const width of [390, 1536]) {
    const p = await b.newPage({
      viewport: { width, height: 1000 },
      reducedMotion: "no-preference",
    });
    const mutations = [],
      errors = [],
      remoteProviders = [];
    p.on("request", (r) => {
      if (!["GET", "HEAD", "OPTIONS"].includes(r.method()))
        mutations.push(r.url());
      if (/runway|cloudfront|openai.*\/v1/.test(r.url()))
        remoteProviders.push(r.url());
    });
    p.on("pageerror", (e) => errors.push(String(e)));
    await p.goto(origin + "/", { waitUntil: "networkidle" });
    await p
      .getByRole("button", { name: "Reject optional cookies", exact: true })
      .click();
    const seen = [];
    const check = async (id, film) => {
      const scope = p.getByTestId(id);
      await scope.scrollIntoViewIfNeeded();
      const v = scope.locator(`video[data-creative-film="premium/${film}"]`);
      await v.waitFor();
      await p.waitForFunction(
        (e) => e.readyState >= 2 && !e.paused,
        await v.elementHandle(),
      );
      const a = await v.evaluate((e) => e.currentTime);
      await p.waitForTimeout(300);
      const z = await v.evaluate((e) => e.currentTime);
      assert.ok(
        z > a || (await v.evaluate((e) => e.ended)),
        "Media frames advance: " + film,
      );
      seen.push(film);
    };
    assert.equal(
      await p.getByTestId("premium-hero-stage").locator("video").count(),
      0,
      "Hero preserves original artwork motion without video",
    );
    for (const [kind, film] of [
      ["image", "bloom"],
      ["video", "velocity"],
      ["film", "gateway"],
      ["voice", "voice"],
    ])
      await check("story-studio-" + kind, "motion-" + film);
    await check("story-campaign", "motion-campaign");
    await check("story-phone", "phone-call-film");
    await check("story-orchestration", "motion-coordination");
    await check("premium-commerce-scene", "motion-campaign");
    await p
      .getByRole("button", { name: "Websites & SEO", exact: true })
      .click();
    await check("premium-commerce-scene", "motion-website");
    await p.getByTestId("story-site-prompt").getByRole("button").click();
    await p.waitForTimeout(1900);
    assert.match(
      await p.getByTestId("story-build-progress").innerText(),
      /Content\s*✓/,
    );
    if (width === 1536) await check("os-sidebar-agent", "motion-sidebar");
    await p
      .getByRole("button", { name: "Ask FlowAgent", exact: true })
      .first()
      .click();
    await p
      .getByRole("button", { name: "Pause visual motion", exact: true })
      .click();
    await p
      .getByRole("button", { name: "Close FlowAgent preview", exact: true })
      .click();
    assert.ok(
      await p
        .locator("video[data-creative-film]")
        .evaluateAll((vs) => vs.every((v) => v.paused)),
    );
    await p
      .getByRole("button", { name: "Ask FlowAgent", exact: true })
      .first()
      .click();
    await p
      .getByRole("button", { name: "Resume visual motion", exact: true })
      .click();
    await p
      .getByRole("button", { name: "Close FlowAgent preview", exact: true })
      .click();
    await p.waitForTimeout(350);
    const offscreen = await p
      .getByTestId("phone-call-video")
      .evaluate((v) => v.paused);
    assert.equal(offscreen, true);
    assert.equal(errors.length, 0);
    assert.equal(mutations.length, 0);
    assert.equal(remoteProviders.length, 0);
    results.push({
      width,
      clipsVerified: seen,
      heroVideo: false,
      realFramesAdvance: true,
      sharedPause: true,
      offscreenPause: true,
      localBuildSequence: true,
      runtimeErrors: errors,
      mutatingRequests: mutations,
      productionProviderRequests: remoteProviders,
    });
    await p.close();
  }
  for (const mode of ["reduced-motion", "save-data"]) {
    const p = await b.newPage({
      viewport: { width: 390, height: 1000 },
      reducedMotion: mode === "reduced-motion" ? "reduce" : "no-preference",
    });
    if (mode === "save-data")
      await p.addInitScript(() =>
        Object.defineProperty(navigator, "connection", {
          value: { saveData: true },
          configurable: true,
        }),
      );
    const movies = [];
    p.on("request", (r) => {
      if (r.url().includes(".mp4")) movies.push(r.url());
    });
    await p.goto(origin + "/", { waitUntil: "networkidle" });
    await p
      .getByRole("button", { name: "Reject optional cookies", exact: true })
      .click();
    for (const id of [
      "story-studio-image",
      "story-studio-video",
      "story-studio-film",
      "story-studio-voice",
      "story-campaign",
      "story-phone",
      "story-orchestration",
      "premium-commerce-scene",
    ])
      await p.getByTestId(id).scrollIntoViewIfNeeded();
    await p.waitForTimeout(2400);
    assert.equal(movies.length, 0);
    assert.ok(
      await p
        .locator("video[data-creative-film]")
        .evaluateAll((vs) => vs.every((v) => !v.getAttribute("src"))),
    );
    results.push({ mode, staticFallbacks: true, movieRequests: movies.length });
    await p.close();
  }
  fs.writeFileSync(
    out + "/media-controls.json",
    JSON.stringify(results, null, 2),
  );
  console.log(
    "Pass: every major Home motion showcase, native media frames, pause, reduced motion, data saving and no runtime provider calls.",
  );
} finally {
  await b.close();
}
