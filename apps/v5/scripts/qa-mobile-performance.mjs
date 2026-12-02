import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const lighthouseVersion = '13.6.0';
const routes = [
  ['home', '/'],
  ['pricing', '/pricing'],
  ['product', '/product'],
];

function run() {
  const { values } = parseArgs({
    options: {
      origin: { type: 'string' },
      out: { type: 'string' },
      lighthouse: { type: 'string', default: 'lighthouse' },
      runs: { type: 'string', default: '3' },
      'chrome-flags': { type: 'string', default: '--headless=new --disable-dev-shm-usage' },
    },
  });
  if (!values.origin || !values.out) throw new Error('Supply --origin and a new --out directory.');
  const origin = new URL(values.origin);
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname);
  if ((origin.protocol !== 'https:' && !(loopback && origin.protocol === 'http:')) ||
    origin.pathname !== '/' || origin.username || origin.password || origin.hash || origin.search) {
    throw new Error('Use an HTTPS origin or a loopback HTTP origin.');
  }
  const runs = Number(values.runs);
  if (!Number.isSafeInteger(runs) || runs < 1) throw new Error('Use a positive whole number of runs.');

  const version = spawnSync(values.lighthouse, ['--version'], { encoding: 'utf8', timeout: 10_000 });
  if (version.status !== 0 || version.stdout?.trim() !== lighthouseVersion) {
    throw new Error(`Use Lighthouse ${lighthouseVersion} on PATH or supply its executable with --lighthouse.`);
  }
  const output = resolve(values.out);
  mkdirSync(output);
  const results = new Map(routes.map(([name, path]) => [name, { path, runs: [] }]));
  for (let iteration = 1; iteration <= runs; iteration += 1) {
    for (const [name, path] of routes) {
      const file = `${name}-${iteration}.json`;
      const target = new URL(path, origin);
      const result = spawnSync(values.lighthouse, [
        target.href,
        '--quiet',
        '--form-factor=mobile',
        '--throttling-method=simulate',
        '--only-categories=performance,accessibility,best-practices,seo',
        `--chrome-flags=${values['chrome-flags']}`,
        '--output=json',
        `--output-path=${join(output, file)}`,
      ], { stdio: 'inherit', timeout: 240_000 });
      if (result.status !== 0) throw new Error(`Lighthouse failed on ${path} in pass ${iteration}.`);
      const report = JSON.parse(readFileSync(join(output, file), 'utf8'));
      const score = report.categories?.performance?.score;
      if (report.runtimeError || typeof score !== 'number' || report.lighthouseVersion !== lighthouseVersion ||
        report.finalDisplayedUrl !== target.href) {
        throw new Error(`No matching Lighthouse observation for ${path}.`);
      }
      results.get(name).runs.push({
        file,
        measuredAt: report.fetchTime,
        scores: Object.fromEntries(Object.entries(report.categories)
          .map(([key, category]) => [key, category.score])),
        lcpMs: report.audits['largest-contentful-paint'].numericValue,
        fcpMs: report.audits['first-contentful-paint'].numericValue,
        tbtMs: report.audits['total-blocking-time'].numericValue,
        cls: report.audits['cumulative-layout-shift'].numericValue,
        benchmarkIndex: report.environment.benchmarkIndex,
        browser: report.environment.hostUserAgent,
        emulation: report.configSettings.screenEmulation,
        throttling: report.configSettings.throttling,
        warnings: report.runWarnings,
      });
    }
  }
  const pages = [...results.values()].map((page) => {
    const scores = page.runs.map(({ scores: result }) => result.performance).sort((a, b) => a - b);
    const median = (scores[Math.floor((runs - 1) / 2)] + scores[Math.floor(runs / 2)]) / 2;
    return { ...page, medianPerformance: median, reachedTarget: runs >= 3 && median >= 0.9 };
  });
  const summary = {
    origin: origin.origin,
    lighthouseVersion,
    chromeFlags: values['chrome-flags'],
    runsPerPage: runs,
    performanceTarget: 0.9,
    pages,
  };
  const report = `${JSON.stringify(summary, null, 2)}\n`;
  writeFileSync(join(output, 'summary.json'), report);
  console.log(report.trimEnd());
}

try {
  run();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
