/** Run against the real Expo export. QA dependencies may live outside the app:
 * NODE_PATH=/path/to/qa/node_modules node scripts/qa-premium-home.mjs --origin http://127.0.0.1:3000 --out /path/to/evidence
 * Requires playwright and @axe-core/playwright; no application dependencies added.
 */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const AxeBuilder = require('@axe-core/playwright').default;
const { values } = parseArgs({
  options: {
    origin: { type: 'string' },
    out: { type: 'string' },
    executable: { type: 'string', default: '/usr/bin/chromium' },
  },
});
assert(values.origin && values.out, 'Supply --origin and --out');
mkdirSync(values.out, { recursive: true });
const browser = await chromium.launch({
  executablePath: values.executable,
  args: ['--no-sandbox'],
});
const results = [];
try {
  for (const [width, theme] of [
    [390, 'light'],
    [768, 'dark'],
    [1536, 'light'],
    [1536, 'dark'],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height: 1000 },
      reducedMotion: 'reduce',
    });
    await context.addInitScript(
      (theme) => localStorage.setItem('v5:theme', theme),
      theme,
    );
    const page = await context.newPage();
    const errors = [];
    const mutations = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    page.on('request', (request) => {
      if (!['GET', 'HEAD'].includes(request.method()))
        mutations.push(request.url());
    });
    await page.goto(values.origin, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Reject optional cookies' }).click();
    await page
      .getByRole('button', { name: 'Restart demo', exact: true })
      .waitFor();
    assert.equal(await page.getByRole('main').count(), 1);
    assert.equal(await page.getByRole('heading', { level: 1 }).count(), 1);
    assert.equal(
      await page.locator('link[rel=canonical]').getAttribute('href'),
      'https://flowsmartly.com/',
    );
    await page.getByTestId('activity-1').click();
    await page.getByText('$8,420', { exact: true }).waitFor();
    await page.getByTestId('activity-2').click();
    await page.getByText('$16,440', { exact: true }).waitFor();
    for (let stage = 0; stage < 5; stage++) {
      await page.getByTestId(`demo-stage-${stage}`).click();
      assert.equal(
        await page
          .getByTestId(`demo-stage-${stage}`)
          .getAttribute('aria-pressed'),
        'true',
      );
    }
    await page
      .getByText('Simulated outcome. Nothing has been sent or published.')
      .waitFor();
    await page
      .getByRole('button', { name: 'Replay demo', exact: true })
      .press('Enter');
    assert.equal(
      await page.getByTestId('demo-stage-0').getAttribute('aria-pressed'),
      'true',
    );
    // Native navigation links, theme control, menus and skip link stay wired.
    await page
      .getByRole('button', { name: 'Next creative showcase', exact: true })
      .click();
    await page.waitForTimeout(150);
    const x = await page
      .getByTestId('premium-carousel')
      .evaluate((e) => e.scrollLeft);
    assert(x > 0, 'Creative carousel moves horizontally');
    await page.getByRole('button', { name: 'Email', exact: true }).click();
    await page
      .getByText('TO · SAMPLE CONSENTED AUDIENCE', { exact: true })
      .waitFor();
    await page.getByRole('button', { name: 'Yearly', exact: true }).click();
    assert.equal(
      await page.getByTestId('premium-price-personal').innerText(),
      '$192',
    );
    assert.equal(
      await page.getByTestId('premium-price-business').innerText(),
      '$1152',
    );
    await page.getByRole('button', { name: 'Monthly', exact: true }).click();
    assert.equal(
      await page.getByTestId('premium-price-personal').innerText(),
      '$20',
    );
    const ask = page
      .getByRole('button', { name: 'Ask FlowAgent', exact: true })
      .first();
    await ask.click();
    await page
      .getByRole('dialog', { name: 'FlowAgent public preview' })
      .waitFor();
    await page
      .getByRole('textbox', { name: 'Ask about FlowSmartly' })
      .fill('Help me create a professional video.');
    await page
      .getByRole('button', { name: 'Open your FlowAgent question' })
      .click();
    assert.equal(
      await page
        .getByRole('link', { name: 'Continue in FlowAgent', exact: true })
        .getAttribute('href'),
      '/flowagent',
    );
    await page
      .getByText(
        'This public preview does not answer with live AI, run tasks or use credits. Your text stays in this page and is not sent.',
        { exact: true },
      )
      .waitFor();
    await page
      .getByRole('button', { name: 'Pause visual motion', exact: true })
      .click();
    await page
      .getByRole('button', { name: 'Close FlowAgent preview', exact: true })
      .click();
    await page
      .getByRole('dialog', { name: 'FlowAgent public preview' })
      .waitFor({ state: 'hidden' });
    if (width >= 1440) {
      assert.equal(
        await page
          .getByRole('banner')
          .getByRole('link', { name: 'Log in', exact: true })
          .getAttribute('href'),
        '/login',
      );
      assert.equal(
        await page
          .getByRole('banner')
          .getByRole('link', { name: 'Create account', exact: true })
          .getAttribute('href'),
        '/register',
      );
      await page
        .getByRole('banner')
        .getByRole('link', { name: 'Product', exact: true })
        .hover();
      await page.getByTestId('public-mega-panel').waitFor();
      await page.keyboard.press('Escape');
    } else {
      await page
        .getByRole('button', { name: 'Open navigation', exact: true })
        .click();
      await page
        .getByRole('button', { name: 'Close navigation menu', exact: true })
        .last()
        .click();
      await page
        .getByRole('button', { name: 'Open navigation', exact: true })
        .waitFor();
    }
    const skip = page.getByRole('link', { name: 'Skip to main content' });
    await skip.press('Enter');
    assert.equal(
      await page.evaluate(() =>
        document.activeElement?.matches('main#fs-main'),
      ),
      true,
    );
    if (width < 640) {
      const boxes = await page
        .getByTestId('premium-metric')
        .evaluateAll((nodes) =>
          nodes.map((n) => n.getBoundingClientRect().toJSON()),
        );
      assert(
        boxes[0].bottom <= boxes[1].top && boxes[1].bottom <= boxes[2].top,
        'Stacked metrics never overlap',
      );
      const last = await page.getByTestId('demo-stage-4').boundingBox();
      const next = await page.getByTestId('premium-split').boundingBox();
      assert(
        last.y + last.height <= next.y,
        'Workflow steps never overlap the demonstration',
      );
    }
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth > innerWidth ||
        [...document.querySelectorAll('main')].some(
          (e) => e.scrollWidth > e.clientWidth + 1,
        ),
    );
    assert.equal(overflow, false, 'No horizontal page overflow');
    await page.waitForTimeout(300);
    const axe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    writeFileSync(
      `${values.out}/axe-${width}-${theme}.json`,
      JSON.stringify(axe, null, 2),
    );
    assert.deepEqual(
      axe.violations.map(({ id, nodes }) => ({
        id,
        nodes: nodes.map((n) => n.html),
      })),
      [],
      'No automated accessibility violations',
    );
    assert.deepEqual(errors, [], 'No hydration or runtime errors');
    assert.deepEqual(mutations, [], 'Demo does not issue mutating requests');
    results.push({
      width,
      theme,
      overflow,
      axeViolations: axe.violations.length,
      runtimeErrors: errors,
      mutatingRequests: mutations,
    });
    await context.close();
  }
  for (const width of [390, 768, 1536]) {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width, height: 1000 },
    });
    const page = await context.newPage();
    await page.goto(values.origin);
    await page.getByRole('heading', { level: 1 }).waitFor();
    assert.equal(await page.getByTestId('premium-dashboard').count(), 1);
    assert.equal(
      await page
        .getByRole('link', { name: 'Create account', exact: true })
        .first()
        .getAttribute('href'),
      '/register',
    );
    assert.equal(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth > innerWidth ||
          document.querySelector('main').scrollWidth >
            document.querySelector('main').clientWidth + 1,
      ),
      false,
      'No JavaScript overflow',
    );
    await page.screenshot({ path: `${values.out}/no-js-${width}.png` });
    results.push({ width, javaScript: false, readable: true, overflow: false });
    await context.close();
  }
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`${values.origin}/?experience=classic`, {
    waitUntil: 'networkidle',
  });
  await page.locator('#fs-home-hero').waitFor();
  assert.equal(await page.getByTestId('premium-home').count(), 0);
  await page.goto(`${values.origin}/?experience=premium`, {
    waitUntil: 'networkidle',
  });
  await page.getByTestId('premium-home').waitFor();
  await page.getByRole('button', { name: 'Reject optional cookies' }).click();
  await page.getByRole('button', { name: 'Play demo', exact: true }).click();
  await page.waitForTimeout(4500);
  assert.equal(
    await page.getByTestId('demo-stage-1').getAttribute('aria-pressed'),
    'true',
  );
  await page.getByRole('button', { name: 'Pause demo', exact: true }).click();
  await page.waitForTimeout(4400);
  assert.equal(
    await page.getByTestId('demo-stage-1').getAttribute('aria-pressed'),
    'true',
  );
  assert.deepEqual(errors, []);
  results.push({
    presentationSwitch: true,
    playPause: true,
    runtimeErrors: errors,
  });
  await context.close();
  writeFileSync(
    `${values.out}/summary.json`,
    JSON.stringify({ browser: browser.version(), results }, null, 2),
  );
  console.log(
    `PASS: ${results.length} browser scenarios. See ${values.out}/summary.json`,
  );
} finally {
  await browser.close();
}
