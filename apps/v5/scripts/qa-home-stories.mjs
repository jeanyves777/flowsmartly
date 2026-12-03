import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
import assert from "node:assert/strict";
import fs from "node:fs";
const args = process.argv.slice(2);
const option = (key, fallback) =>
  args.includes(key) ? args[args.indexOf(key) + 1] : fallback;
const origin = option("--origin", "http://127.0.0.1:3000");
const out = option("--out", "docs/premium-home/story-verification");
const b = await chromium.launch({
  executablePath: option("--executable", "/usr/bin/chromium"),
  args: ["--no-sandbox"],
});
fs.mkdirSync(out, { recursive: true });
const results = [];
try {
  for (const width of [390, 1536]) {
    const p = await b.newPage({
      viewport: { width, height: 1000 },
      reducedMotion: "reduce",
    });
    const mutations = [],
      errors = [];
    p.on("request", (r) => {
      if (!["GET", "HEAD", "OPTIONS"].includes(r.method()))
        mutations.push(r.url());
    });
    p.on("pageerror", (e) => errors.push(String(e)));
    await p.goto(origin + "/", { waitUntil: "networkidle" });
    await p
      .getByRole("button", { name: "Reject optional cookies", exact: true })
      .click();
    const campaign = p.getByTestId("story-campaign");
    await campaign.getByRole("button", { name: "Email", exact: true }).click();
    await campaign
      .getByText("TO · SAMPLE CONSENTED AUDIENCE", { exact: true })
      .waitFor();
    await campaign.getByRole("button", { name: "Social", exact: true }).click();
    await campaign
      .getByRole("button", { name: "Select sample schedule" })
      .click();
    await campaign.getByText("Sample slot selected", { exact: true }).waitFor();
    await p
      .getByTestId("story-campaign-prompt")
      .getByRole("textbox")
      .fill("A sample launch for my studio");
    await p
      .getByTestId("story-campaign-prompt")
      .getByRole("button", { name: "Advance illustrative preview" })
      .click();
    await campaign
      .getByRole("img", {
        name: "Original AI-generated fictional founder in a sunlit creative studio",
      })
      .waitFor();
    const studio = p.getByTestId("story-studio-image");
    const before = await studio.locator("img").first().getAttribute("src");
    await studio
      .getByRole("button", { name: "Switch sample image output" })
      .click();
    assert.notEqual(
      await studio.locator("img").first().getAttribute("src"),
      before,
    );
    await p
      .getByRole("button", { name: "Start call demo", exact: true })
      .click();
    await p
      .getByRole("button", { name: "Next call stage", exact: true })
      .click();
    await p
      .getByRole("button", { name: "Next call stage", exact: true })
      .click();
    await p
      .getByTestId("story-phone")
      .getByText("The next step, captured", { exact: true })
      .waitFor();
    await p.getByTestId("story-task-1").getByRole("button").click();
    assert.equal(
      await p
        .getByTestId("story-task-1")
        .getByRole("button")
        .getAttribute("aria-pressed"),
      "true",
    );
    await p
      .getByRole("button", { name: "Websites & SEO", exact: true })
      .click();
    await p.getByTestId("story-site-prompt").getByRole("button").click();
    await p
      .getByTestId("story-site-browser")
      .getByText("Made for\nyour next chapter.", { exact: true })
      .waitFor();
    await p.getByRole("button", { name: "ListSmartly", exact: true }).click();
    await p
      .getByTestId("story-site-browser")
      .getByText("Website · Source recorded", { exact: true })
      .waitFor();
    await p
      .getByRole("button", { name: "Leads & customers", exact: true })
      .click();
    await p
      .getByTestId("story-site-browser")
      .getByText("New enquiry · Spring collection", { exact: true })
      .waitFor();
    const reducedAnimation = await p
      .getByTestId("story-orchestration-orb")
      .evaluate((e) => getComputedStyle(e).animationName);
    assert.equal(reducedAnimation, "none");
    assert.equal(mutations.length, 0);
    assert.equal(errors.length, 0);
    results.push({
      width,
      campaignChannels: true,
      sampleSchedule: true,
      editablePromptAndPreview: true,
      creativeOutput: true,
      phoneStages: true,
      workflowSelection: true,
      websiteVariant: true,
      listingAndCustomerViews: true,
      reducedMotion: true,
      mutatingRequests: mutations,
      runtimeErrors: errors,
    });
    await p.close();
  }
  const p = await b.newPage({
    viewport: { width: 1536, height: 1000 },
    reducedMotion: "no-preference",
  });
  await p.goto(origin + "/", { waitUntil: "networkidle" });
  await p
    .getByRole("button", { name: "Reject optional cookies", exact: true })
    .click();
  await p.getByTestId("story-orchestration").scrollIntoViewIfNeeded();
  await p.waitForTimeout(250);
  const active = await p
    .getByTestId("story-orchestration-orb")
    .evaluate((e) => getComputedStyle(e).animationName);
  assert.equal(active, "story-orbit");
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
  const paused = await p
    .getByTestId("story-orchestration-orb")
    .evaluate((e) => getComputedStyle(e).animationPlayState);
  assert.equal(paused, "paused");
  results.push({ ambientMotionInView: true, globalPause: true });
  await p.close();
  fs.writeFileSync(
    out + "/story-controls.json",
    JSON.stringify(results, null, 2),
  );
  console.log(
    "Pass: layered story interactions, demo isolation, reduced motion and global pause.",
  );
} finally {
  await b.close();
}
