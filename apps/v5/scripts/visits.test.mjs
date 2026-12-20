/**
 * What this site sends to its own visit counter, and what it never sends.
 *
 *   node --test scripts/visits.test.mjs      (Node 23.6+)
 *
 * Runs the real `src/lib/analytics.ts` and `src/lib/visits.ts` against a small browser.
 */
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

registerHooks({
  resolve(specifier, context, next) {
    if (specifier === 'react-native')
      return { url: 'data:text/javascript,export const Platform={OS:"web"}', shortCircuit: true };
    if (specifier === './analytics') return next('./analytics.ts' + new URL(context.parentURL).search, context);
    return next(specifier, context);
  },
});

const LIB = path.join(import.meta.dirname, '../src/lib');
let load = 0;

async function page({ url = 'https://flowsmartly.com/', referrer = '', gpc = false, store = new Map() } = {}) {
  const sent = [];
  const listeners = [];
  const define = (name, value) =>
    Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  define('window', { location: new URL(url) });
  define('document', {
    referrer,
    visibilityState: 'visible',
    addEventListener: (_name, run) => listeners.push(run),
  });
  define('navigator', {
    globalPrivacyControl: gpc,
    sendBeacon: (to, body) => sent.push({ to, ...JSON.parse(body) }),
  });
  define('localStorage', {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
    removeItem: (key) => store.delete(key),
  });
  load += 1;
  const at = (file) => `${pathToFileURL(path.join(LIB, file)).href}?${load}`;
  const visits = await import(at('visits.ts'));
  const analytics = await import(at('analytics.ts'));
  visits.installVisits();
  return {
    ...analytics,
    sent,
    store,
    hide() {
      document.visibilityState = 'hidden';
      for (const run of listeners) run();
    },
  };
}

test('nothing is sent or stored before the visitor answers, nor after a refusal', async () => {
  const one = await page();
  one.pageView('/pricing');
  one.trackCta('start');
  one.hide();
  assert.deepEqual(one.sent, []);
  assert.equal(one.store.size, 0);
  one.setConsentPreferences({ analytics: false, marketing: false });
  one.pageView('/product');
  assert.deepEqual(one.sent, []);
  assert.deepEqual([...one.store.keys()], ['fs.consent.v1']);
});

test('once allowed: the page already open, where it came from, and a button', async () => {
  const one = await page({
    url: 'https://flowsmartly.com/pricing?utm_source=news&utm_medium=email&utm_campaign=dec&email=ana@example.com',
    referrer: 'https://mail.example/',
  });
  one.pageView('/pricing', 'Pricing');
  one.setConsentPreferences({ analytics: true, marketing: false });
  one.pageView('/product');
  one.trackCta('start');
  one.hide();
  assert.deepEqual(
    one.sent.map(({ visitor, visit, ...rest }) => rest),
    [
      {
        to: '/.well-known/flowsmartly-connector/visits',
        type: 'page',
        path: '/pricing',
        referrer: 'https://mail.example/',
        source: 'news',
        medium: 'email',
      },
      { to: '/.well-known/flowsmartly-connector/visits', type: 'page', path: '/product' },
      { to: '/.well-known/flowsmartly-connector/visits', type: 'event', path: '/product', name: 'start' },
      { to: '/.well-known/flowsmartly-connector/visits', type: 'leave', path: '/product' },
    ],
  );
  assert.equal(new Set(one.sent.map((hit) => hit.visit)).size, 1);
  assert.ok(!JSON.stringify(one.sent).includes('ana@example.com'));
});

test('the campaign needs the marketing consent too, and Global Privacy Control refuses it', async () => {
  const url = 'https://flowsmartly.com/?utm_source=x&utm_campaign=dec';
  for (const [gpc, campaign] of [
    [false, 'dec'],
    [true, undefined],
  ]) {
    const one = await page({ url, gpc });
    one.setConsentPreferences({ analytics: true, marketing: true });
    one.pageView('/');
    assert.equal(one.sent[0].campaign, campaign);
  }
});

test('the same browser is one visitor; half an hour later is another visit', async () => {
  const store = new Map();
  const first = await page({ store });
  first.setConsentPreferences({ analytics: true, marketing: false });
  first.pageView('/');
  const held = JSON.parse(store.get('fs.visits.v1'));
  store.set('fs.visits.v1', JSON.stringify({ ...held, at: held.at - 31 * 60 * 1000 }));
  const second = await page({ store });
  second.pageView('/pricing');
  assert.equal(second.sent[0].visitor, first.sent[0].visitor);
  assert.notEqual(second.sent[0].visit, first.sent[0].visit);
});

test('withdrawing removes the ids at once and stops the sending', async () => {
  const one = await page();
  one.setConsentPreferences({ analytics: true, marketing: false });
  one.pageView('/');
  assert.ok(one.store.has('fs.visits.v1'));
  one.resetConsent();
  assert.ok(!one.store.has('fs.visits.v1'));
  one.pageView('/pricing');
  one.hide();
  assert.equal(one.sent.length, 1);
});
