import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const { default: AxeBuilder } = require("@axe-core/playwright");
const args = process.argv.slice(2);
const option = (key, fallback) =>
  args.includes(key) ? args[args.indexOf(key) + 1] : fallback;
const origin = option("--origin", "http://127.0.0.1:3000");
const sitemap = await (await fetch(origin + "/sitemap.xml")).text();
const routes = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(
  (m) => new URL(m[1]).pathname,
);
const out = option("--out", "docs/premium-home/public-verification");
fs.mkdirSync(out + "/viewports", { recursive: true });
const b = await chromium.launch({
  executablePath: option("--executable", "/usr/bin/chromium"),
  args: ["--no-sandbox"],
});
const rows = [];

try {
  await Promise.all(
    [390, 1536].map(async (width) => {
      for (const route of routes) {
        const theme = width === 390 ? "light" : "dark";
        const c = await b.newContext({
          viewport: { width, height: 1000 },
          reducedMotion: "reduce",
        });
        await c.addInitScript(
          (t) => localStorage.setItem("v5:theme", t),
          theme,
        );
        const p = await c.newPage();
        const errors = [],
          mutations = [];
        p.on("pageerror", (e) => errors.push(String(e)));
        p.on("request", (r) => {
          if (!["GET", "HEAD", "OPTIONS"].includes(r.method()))
            mutations.push(r.url());
        });
        const response = await p.goto(origin + route, {
          waitUntil: "networkidle",
        });
        await p
          .getByRole("button", { name: "Reject optional cookies", exact: true })
          .click();
        await p.waitForTimeout(150);
        const data = await p.evaluate(() => {
          const headings = [
            ...document.querySelectorAll('[role="heading"][aria-level="1"],h1'),
          ];
          const h = headings[0];
          return {
            title: document.title,
            canonical: document
              .querySelector("link[rel=canonical]")
              ?.getAttribute("href"),
            description: document
              .querySelector("meta[name=description]")
              ?.getAttribute("content"),
            h1: headings.map((x) => x.textContent.trim()),
            overflow: document.documentElement.scrollWidth > innerWidth,
            header: !!document.querySelector("header"),
            footer: !!document.querySelector(
              '[data-testid="premium-site-footer"]',
            ),
            premium: !!document.querySelector('[data-premium-public="true"]'),
            h1Clipped: h
              ? (["hidden", "clip"].includes(getComputedStyle(h).overflowY) &&
                  h.scrollHeight > h.clientHeight + 2) ||
                (["hidden", "clip"].includes(getComputedStyle(h).overflowX) &&
                  h.scrollWidth > h.clientWidth + 2)
              : false,
            heroVideo:
              document.querySelector(
                '[data-testid="premium-hero-stage"] video',
              ) !== null,
          };
        });
        const name =
          route === "/" ? "home" : route.slice(1).replaceAll("/", "--");
        await p.screenshot({
          path: `${out}/viewports/${name}-${width}-${theme}.png`,
        });
        let violations = [];
        if (true) {
          const scan = await new AxeBuilder({ page: p })
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
            .analyze();
          violations = scan.violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            nodes: v.nodes.map((n) => ({
              target: n.target,
              html: n.html,
              summary: n.failureSummary,
            })),
          }));
        }
        rows.push({
          route,
          width,
          theme,
          status: response.status(),
          ...data,
          errors,
          mutations,
          axeScanned: true,
          violations,
        });
        fs.writeFileSync(
          out + "/route-audit.json",
          JSON.stringify(rows, null, 2),
        );
        console.log(
          route,
          width,
          violations.map((x) => x.id).join(",") || "ok",
          data.overflow ? "OVERFLOW" : "",
          data.h1Clipped ? "H1 CLIPPED" : "",
          errors.length ? "ERROR" : "",
        );
        await c.close();
      }
    }),
  );
} finally {
  await b.close();
}

if (
  rows.some(
    (r) =>
      r.status !== 200 ||
      r.errors.length ||
      r.mutations.length ||
      r.overflow ||
      r.h1Clipped ||
      r.violations.length,
  )
)
  process.exitCode = 1;
