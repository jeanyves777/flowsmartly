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
    const movies = [],
      mutations = [],
      errors = [];
    p.on("request", (r) => {
      if (r.url().includes(".mp4") && r.url().includes("phone-caller"))
        movies.push(r.url());
      if (!["GET", "HEAD", "OPTIONS"].includes(r.method()))
        mutations.push(r.url());
    });
    p.on("pageerror", (e) => errors.push(String(e)));
    await p.goto(origin + "/", { waitUntil: "networkidle" });
    await p
      .getByRole("button", { name: "Reject optional cookies", exact: true })
      .click();
    assert.equal(movies.length, 0, "Movie must not load above the fold");
    const phone = p.getByTestId("story-phone"),
      video = p.getByTestId("phone-call-video");
    await phone.scrollIntoViewIfNeeded();
    await p.waitForFunction(() => {
      const v = document.querySelector('[data-testid="phone-call-video"]');
      return v.readyState >= 2 && !v.paused;
    });
    const first = await video.evaluate((v) => v.currentTime);
    await p.waitForTimeout(600);
    const second = await video.evaluate((v) => v.currentTime);
    assert.ok(second > first + 0.1, "Actual video frames must advance");
    assert.ok(movies.length > 0);
    await p.getByTestId("premium-hero-rebuilt").scrollIntoViewIfNeeded();
    await p.waitForTimeout(350);
    assert.equal(
      await video.evaluate((v) => v.paused),
      true,
      "Offscreen video pauses",
    );
    await phone.scrollIntoViewIfNeeded();
    await p.waitForTimeout(350);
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
    assert.equal(await video.evaluate((v) => v.paused), true);
    assert.equal(
      await p
        .getByTestId("premium-phone-device")
        .evaluate((e) => getComputedStyle(e).animationPlayState),
      "paused",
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
    assert.equal(await video.evaluate((v) => v.paused), false);
    const box = await p.getByTestId("premium-phone-device").boundingBox();
    await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await phone
      .getByRole("button", { name: "Open sample dial pad", exact: true })
      .click();
    const before = await p.getByTestId("phone-dial-number").innerText();
    await phone
      .getByRole("button", { name: "Sample dial digit 7", exact: true })
      .click();
    assert.equal(
      await p.getByTestId("phone-dial-number").innerText(),
      before + "7",
    );
    await phone
      .getByRole("button", { name: "Delete sample dial digit", exact: true })
      .click();
    assert.equal(await p.getByTestId("phone-dial-number").innerText(), before);
    await phone
      .getByRole("button", {
        name: "Call demo — start simulated phone call",
        exact: true,
      })
      .click();
    assert.match(
      await p.getByTestId("phone-live-state").innerText(),
      /Dialing/,
    );
    await p.waitForTimeout(3050);
    assert.match(
      await p.getByTestId("phone-live-state").innerText(),
      /Connected/,
    );
    await p.waitForTimeout(5100);
    assert.match(
      await p.getByTestId("phone-live-state").innerText(),
      /Call complete/,
    );
    assert.equal(await video.evaluate((v) => v.paused), true);
    await p.getByTestId("phone-summary-chip").waitFor();
    assert.equal(errors.length, 0);
    assert.equal(mutations.length, 0);
    results.push({
      width,
      lazyLoad: true,
      realVideoAdvances: true,
      offscreenPause: true,
      globalPauseAndResume: true,
      workingSampleKeypad: true,
      callStateTransitions: true,
      summaryAppears: true,
      runtimeErrors: errors,
      mutatingRequests: mutations,
      movieRequests: movies.length,
    });
    await p.close();
  }
  const p = await b.newPage({
    viewport: { width: 390, height: 1000 },
    reducedMotion: "reduce",
  });
  const movies = [];
  p.on("request", (r) => {
    if (r.url().includes(".mp4") && r.url().includes("phone-caller"))
      movies.push(r.url());
  });
  await p.goto(origin + "/", { waitUntil: "networkidle" });
  await p
    .getByRole("button", { name: "Reject optional cookies", exact: true })
    .click();
  await p.getByTestId("story-phone").scrollIntoViewIfNeeded();
  await p.waitForTimeout(400);
  assert.equal(
    await p.getByTestId("phone-call-video").getAttribute("src"),
    null,
  );
  assert.equal(movies.length, 0);
  assert.equal(
    await p
      .getByTestId("premium-phone-device")
      .evaluate((e) => getComputedStyle(e).animationName),
    "none",
  );
  await p.getByRole("button", { name: "Start call demo", exact: true }).click();
  await p.getByRole("button", { name: "Next call stage", exact: true }).click();
  assert.match(
    await p.getByTestId("phone-live-state").innerText(),
    /Connected/,
  );
  await p.getByRole("button", { name: "Next call stage", exact: true }).click();
  assert.match(
    await p.getByTestId("phone-live-state").innerText(),
    /Call complete/,
  );
  results.push({
    reducedMotion: true,
    posterOnly: true,
    noVideoDownload: true,
    manualStages: true,
  });
  await p.close();
  fs.writeFileSync(
    out + "/phone-controls.json",
    JSON.stringify(results, null, 2),
  );
  console.log(
    "Pass: real footage, lazy loading, offscreen/global/reduced-motion pause, keypad and call-state transitions.",
  );
} finally {
  await b.close();
}
