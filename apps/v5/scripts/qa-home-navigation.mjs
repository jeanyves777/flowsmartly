import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const args = process.argv.slice(2);
const option = (key, fallback) =>
  args.includes(key) ? args[args.indexOf(key) + 1] : fallback;
const origin = option("--origin", "http://127.0.0.1:3000");
import assert from "node:assert/strict";
import fs from "node:fs";
const out = option("--out", "docs/premium-home/navigation-verification");
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({
  executablePath: option("--executable", "/usr/bin/chromium"),
  args: ["--no-sandbox"],
});
const result = [];
try {
  const p = await b.newPage({
    viewport: { width: 1536, height: 1000 },
    reducedMotion: "reduce",
  });
  for (const menu of ["Product", "Solutions", "Resources"]) {
    const sets = [];
    for (const view of ["classic", "premium"]) {
      await p.goto(origin + "/?experience=" + view, {
        waitUntil: "networkidle",
      });
      await p
        .getByRole("button", { name: "Reject optional cookies", exact: true })
        .click({ timeout: 1000 })
        .catch(() => {});
      const trigger = p
        .getByRole("banner")
        .getByRole("link", { name: menu, exact: true });
      await trigger.hover();
      sets.push(
        await p
          .getByTestId("public-mega-panel")
          .locator("a[href]")
          .evaluateAll((a) =>
            [...new Set(a.map((e) => new URL(e.href).pathname))].sort(),
          ),
      );
      if (view === "premium") {
        await p.mouse.move(2, 800);
        await p.waitForTimeout(250);
        await trigger.focus();
        await p.keyboard.press("ArrowDown");
        await p.waitForTimeout(120);
        assert.ok(
          await p.evaluate(() =>
            Boolean(
              document.activeElement.closest(
                '[data-testid="public-mega-panel"]',
              ),
            ),
          ),
        );
        await p.keyboard.press("Escape");
        await p.waitForTimeout(150);
        assert.ok(
          await trigger.evaluate((e) => document.activeElement === e),
          "Escape restores trigger focus",
        );
        assert.equal(await p.getByTestId("public-mega-panel").count(), 0);
      } else await p.keyboard.press("Escape");
    }
    assert.ok(
      sets[0].every((h) => sets[1].includes(h)),
      menu + " lost destinations",
    );
    result.push({
      menu,
      classicDestinations: sets[0],
      premiumDestinations: sets[1],
      allPreserved: true,
      keyboardOpenAndEscape: true,
    });
  }
  const footerSets = [];
  for (const view of ["classic", "premium"]) {
    await p.goto(origin + "/?experience=" + view, { waitUntil: "networkidle" });
    footerSets.push(
      await p
        .getByRole("contentinfo")
        .locator("a[href]")
        .evaluateAll((a) =>
          [...new Set(a.map((e) => new URL(e.href).pathname))].sort(),
        ),
    );
  }
  assert.ok(footerSets[0].every((h) => footerSets[1].includes(h)));
  result.push({
    footerDestinationsPreserved: true,
    classic: footerSets[0],
    premium: footerSets[1],
  });
  await p.getByTestId("premium-site-footer").scrollIntoViewIfNeeded();
  await p
    .getByRole("button", {
      name: "Continue to product updates request",
      exact: true,
    })
    .click();
  await p.getByText("Enter a valid email address.", { exact: true }).waitFor();
  await p
    .getByRole("textbox", {
      name: "Email for product updates request",
      exact: true,
    })
    .fill("demo@example.com");
  await p
    .getByRole("button", {
      name: "Continue to product updates request",
      exact: true,
    })
    .click();
  await p.waitForURL(/\/company\/contact\?topic=updates.*email=demo/);
  result.push({
    updatesExistingHandoff: true,
    emailValidation: true,
    noSubscriptionClaim: true,
  });
  await p.close();
  fs.writeFileSync(
    out + "/navigation-controls.json",
    JSON.stringify(result, null, 2),
  );
  console.log(
    "PASS: destination parity, keyboard opening, Escape focus restoration and existing update-request handoff.",
  );
} finally {
  await b.close();
}
