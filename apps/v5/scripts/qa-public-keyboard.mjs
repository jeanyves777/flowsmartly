// Serve the V5 web export, then run this with the same Playwright runtime used by qa-news-render.
// node scripts/qa-public-keyboard.mjs --origin http://127.0.0.1:4867 --browser firefox
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { parseArgs } from 'node:util';

const { values } = parseArgs({ options: {
  origin: { type: 'string' },
  browser: { type: 'string', default: 'firefox' },
  executable: { type: 'string' },
} });
if (!values.origin || !['chromium', 'firefox', 'webkit'].includes(values.browser)) {
  throw new Error('Supply --origin and a Playwright browser (chromium, firefox or webkit).');
}
const origin = new URL(values.origin);
const require = createRequire(import.meta.url);
const playwright = require('playwright');
const browser = await playwright[values.browser].launch({ executablePath: values.executable });

try {
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await desktop.goto(origin.href);
  const pricing = desktop.getByRole('banner').getByRole('link', { name: 'Pricing', exact: true });
  await pricing.press('Enter');
  await desktop.waitForURL(new URL('/pricing', origin).href);
  const currentMain = desktop.getByRole('main');
  await currentMain.getByRole('heading', { level: 1, name: 'Start lean. Scale when growth demands it.' }).waitFor();
  const skip = desktop.getByRole('link', { name: 'Skip to main content' });
  assert.equal(await skip.getAttribute('href'), '#fs-main');
  await skip.press('Enter');
  await desktop.waitForFunction(() => document.activeElement?.matches('main#fs-main'));
  await desktop.keyboard.press('Tab');
  assert.equal(await currentMain.evaluate(main => main.contains(document.activeElement)), true,
    'Tab should continue inside the current page after the skip link');
  await desktop.close();

  const tablet = await browser.newPage({ viewport: { width: 650, height: 900 }, reducedMotion: 'reduce' });
  await tablet.goto(new URL('/pricing', origin).href);
  const comparison = tablet.getByRole('region', { name: 'Plan comparison' });
  assert.equal(await comparison.evaluate(region => region.scrollWidth > region.clientWidth), true,
    'The tablet viewport should exercise a horizontally overflowing table');
  const heading = tablet.getByRole('heading', { name: 'What each plan includes.' });
  await heading.evaluate(element => {
    element.tabIndex = -1;
    element.focus();
  });
  await tablet.keyboard.press('Tab');
  assert.equal(await comparison.evaluate(region => document.activeElement === region), true,
    'The comparison region should be reachable by Tab');
  await tablet.keyboard.press('ArrowRight');
  await tablet.waitForFunction(() => document.activeElement?.scrollLeft > 0);
  await tablet.close();

  console.log(`Pass: ${values.browser} ${browser.version()} moved focus into Pricing and scrolled the tablet plan comparison by keyboard.`);
} finally {
  await browser.close();
}
