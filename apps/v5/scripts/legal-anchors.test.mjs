/**
 * LEGAL-ANCHORS (2026-12-16): every legal page's sections are reachable by link.
 *
 * Meta's App Review opened https://flowsmartly.com/gdpr#data-deletion (the app's
 * Data Deletion Instructions URL) and found nothing there: no section about it,
 * and no legal section rendered an anchor at all. A page's `SECTIONS` list is now
 * the one source of each section's number, title and anchor (`LegalSection id`);
 * this test holds every legal page to it, and the two sections Meta reads.
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('../src/app/legal/', import.meta.url);
const pages = readdirSync(dir).filter((f) => f.endsWith('.tsx'));

function sectionsOf(src) {
  const start = src.indexOf('const SECTIONS');
  const block = src.slice(start, src.indexOf('];', start));
  return [...block.matchAll(/\{ id: '([^']+)', title: /g)].map((m) => m[1]);
}

test('there are legal pages to check', () => assert.ok(pages.length >= 5));

for (const page of pages) {
  test(`${page}: every section is in SECTIONS, in order, each once, with its anchor id`, () => {
    const src = readFileSync(new URL(page, dir), 'utf8');
    const listed = sectionsOf(src);
    const rendered = [...src.matchAll(/<LegalSection id="([^"]+)">/g)].map((m) => m[1]);
    assert.ok(listed.length > 0, 'the page lists its sections');
    assert.deepEqual(rendered, listed);
    assert.equal(new Set(listed).size, listed.length, 'section ids are unique');
    assert.doesNotMatch(src, /<LegalSection number=/, 'number and title come from SECTIONS');
  });
}

test('the shared section renders its id as the DOM anchor and the rail links to it', () => {
  const src = readFileSync(new URL('../src/components/public/legal-page.tsx', import.meta.url), 'utf8');
  assert.match(src, /<View nativeID=\{id\}/);
  assert.match(src, /href: `#\$\{section\.id\}`/);
});

test("Meta's two sections exist: /gdpr#data-deletion and the privacy policy's Facebook and Instagram data", () => {
  const gdpr = readFileSync(new URL('gdpr.tsx', dir), 'utf8');
  const privacy = readFileSync(new URL('privacy.tsx', dir), 'utf8');
  assert.ok(sectionsOf(gdpr).includes('data-deletion'));
  assert.match(gdpr, /Facebook/);
  assert.match(gdpr, /Instagram/);
  assert.ok(sectionsOf(privacy).includes('meta-platform-data'));
  assert.match(privacy, /gdpr#data-deletion/);
});

test('a "see section N" in the GDPR page names the section it means', () => {
  const gdpr = readFileSync(new URL('gdpr.tsx', dir), 'utf8');
  const complaints = sectionsOf(gdpr).indexOf('complaints') + 1;
  assert.match(gdpr, new RegExp(`supervisory authority — see section ${complaints}\.`));
});
