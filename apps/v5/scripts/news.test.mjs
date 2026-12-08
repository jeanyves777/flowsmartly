// The public newsroom's decoder and words, against the shapes the core feed emits.
//
// The core feed is flowsmartly-v5 `domains/websites/src/news.ts` (`publicNewsFeed`,
// `newsroomWords`); its item modes are the `NewsEvidence.mode` union in
// `packages/contracts/src/site-blocks.ts`. The fixtures below copy those shapes,
// including `sourceSummaryDraft` from `first-party-news-feeds.ts` (keyed blocks,
// empty uncertainty and corrections, one source).
//
// Run: node --experimental-strip-types --test scripts/news.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  FIRST_PARTY_NEWSROOM,
  articleCanonicalPath,
  articleHref,
  decodeNews,
  decodeNewsroom,
  decodeWithdrawn,
  isStagedNewsTopic,
  itemKind,
  newsCount,
  newsLongDate,
  newsRelativeDate,
  newsroomTopics,
  relatedNews,
  selectNews,
} from '../src/lib/news.ts';

const here = path.dirname(fileURLToPath(import.meta.url));

/** Every value of `NewsEvidence.mode` the core contract allows. */
export const CORE_ITEM_MODES = ['reporting', 'analysis', 'source_summary'];

/** The first-party feed's `_newsroom`, exactly as `newsroomWords('first_party')` writes it. */
const FIRST_PARTY = {
  kind: 'first_party',
  name: 'FlowSmartly News',
  description: 'Headlines from public sources, each linked to its publisher.',
  author: 'FlowSmartly',
};
/** A customer Site's feed, as `newsroomWords('flowagent', name)` writes it. */
const FLOWAGENT = {
  kind: 'flowagent',
  name: 'FlowAgent News',
  description: 'Original source-grounded reporting and analysis from FlowAgent.',
  author: 'FlowAgent · FlowSmartly',
};

export function item(mode, n = 1) {
  const link = `https://www.example-publisher.com/story-${n}`;
  return {
    id: `page_${mode}_${n}`,
    slug: `story-${mode.replace('_', '-')}-${n}`,
    url: `https://flowsmartly.com/news/article?slug=story-${n}`,
    title: `Publisher headline ${n}`,
    excerpt: 'The feed’s own description, capped.',
    publishedAt: '2026-11-21T14:00:00.000Z',
    text: 'The feed’s own description, capped.\n\nSource: Example Publisher, published 2026-11-21.',
    blocks: [
      { key: 'summary', type: 'rich_text', paragraphs: [{ runs: [{ text: 'The feed’s own description, capped.' }] }] },
      {
        key: 'source',
        type: 'rich_text',
        paragraphs: [
          { runs: [{ text: 'Source: Example Publisher, published 2026-11-21.' }] },
          { runs: [{ text: 'Read the full story at ' }, { text: 'Example Publisher', href: link }] },
        ],
      },
    ],
    editorial: {
      storyKey: `example-publisher.com/story-${n}`,
      category: 'science',
      mode,
      researchedAt: '2026-11-21T14:05:00.000Z',
      sources: [
        {
          url: link,
          title: `Publisher headline ${n}`,
          publisher: 'Example Publisher',
          publishedAt: mode === 'source_summary' && n === 2 ? null : '2026-11-21T13:59:00.000Z',
          retrievedAt: '2026-11-21T14:05:00.000Z',
        },
      ],
      uncertainty: [],
      corrections: [],
    },
    // NEWS-DESIGN r1: the core's `newsArticleView`, exactly as `publicNewsFeed` emits it.
    view: {
      publisher: 'Example Publisher',
      reuse: 'excerpt_only',
      standfirst: 'The feed’s own description, capped.',
      body: [],
      original: { publisher: 'Example Publisher', url: link },
    },
  };
}

export function feed(articles, newsroom = FIRST_PARTY) {
  return {
    version: 'https://jsonfeed.org/version/1.1',
    title: newsroom.name,
    description: newsroom.description,
    home_page_url: 'https://flowsmartly.com/news',
    feed_url: 'https://flowsmartly.com/_news/feed.json',
    dailyTarget: 20,
    _newsroom: newsroom,
    articles,
    items: articles.map((a) => ({
      id: a.url,
      url: a.url,
      title: a.title,
      content_text: a.text,
      date_published: a.publishedAt,
      tags: [a.editorial.category, a.editorial.mode],
      _sources: a.editorial.sources,
    })),
  };
}

for (const mode of CORE_ITEM_MODES)
  test(`the decoder accepts a core feed item of mode ${mode}`, () => {
    const articles = decodeNews(feed([item(mode)]));
    assert.equal(articles.length, 1);
    assert.equal(articles[0].editorial.mode, mode);
  });

test('the decoder accepts a feed of every core mode at once, and a headline with no source date', () => {
  const all = [...CORE_ITEM_MODES.map((m, i) => item(m, i + 1)), item('source_summary', 2)];
  all.at(-1).slug = 'undated-headline';
  assert.equal(decodeNews(feed(all)).length, all.length);
});

test('the decoder still refuses a mode the core contract does not have', () => {
  assert.throws(() => decodeNews(feed([item('opinion')])), /News feed unavailable/);
});

test('an empty feed decodes to no articles — the empty state — not a failure', () => {
  assert.deepEqual(decodeNews(feed([])), []);
  assert.deepEqual(selectNews([], ''), []);
});

test('a missing or broken feed is the only thing that fails', () => {
  assert.throws(() => decodeNews(null), /News feed unavailable/);
  assert.throws(() => decodeNews({}), /News feed unavailable/);
});

test('a headline is labelled by its publisher, not as reporting or analysis', () => {
  assert.equal(itemKind(item('source_summary')), 'From Example Publisher');
  assert.equal(itemKind(item('reporting')), 'Reporting');
  assert.equal(itemKind(item('analysis')), 'Analysis');
});

test('the newsroom words come from _newsroom, with the first-party words as the default', () => {
  assert.deepEqual(decodeNewsroom(feed([], FIRST_PARTY)), FIRST_PARTY);
  assert.deepEqual(decodeNewsroom(feed([], FLOWAGENT)), FLOWAGENT);
  assert.deepEqual(decodeNewsroom({ articles: [] }), FIRST_PARTY_NEWSROOM);
  assert.deepEqual(decodeNewsroom(null), FIRST_PARTY_NEWSROOM);
  assert.deepEqual(decodeNewsroom({ _newsroom: { kind: 'something-else' } }), FIRST_PARTY_NEWSROOM);
  assert.deepEqual(FIRST_PARTY_NEWSROOM, FIRST_PARTY, 'the static default matches the core first-party words');
});

test('the business topics work in the first-party newsroom and its article filter', () => {
  const topics = ['marketing', 'entrepreneurship', 'business-automation', 'small-business'];
  const entries = topics.map((category, i) => {
    const article = item('source_summary', i);
    return { ...article, editorial: { ...article.editorial, category } };
  });
  const decoded = decodeNews(feed(entries));
  for (const [index, topic] of topics.entries()) {
    assert.ok(newsroomTopics(FIRST_PARTY).includes(topic));
    assert.ok(!newsroomTopics(FLOWAGENT).includes(topic));
    assert.equal(isStagedNewsTopic(topic), true);
    assert.deepEqual(selectNews(decoded, '', topic), [entries[index]]);
  }
  assert.equal(isStagedNewsTopic('business'), false);
  assert.equal(isStagedNewsTopic(undefined), false);
});

test('the customer publication keeps its own canonical and indexability', () => {
  const origin = 'https://publisher.example.test';
  const room = decodeNewsroom(feed([], { ...FLOWAGENT, site: { origin, noIndex: true } }));
  assert.deepEqual(room.site, { origin, noIndex: true });
  const article = item('analysis');
  const path = `/blog/${article.slug}`;
  assert.equal(articleCanonicalPath({ ...article, canonicalUrl: origin + path }, room), path);
  assert.equal(
    articleCanonicalPath({ ...article, canonicalUrl: `https://foreign.example.test${path}` }, room),
    articleHref(article.slug),
  );
  assert.equal(decodeNewsroom(feed([], { ...FLOWAGENT, site: { origin: origin + '/path' } })).site, undefined);
});

const editorialImage = {
  kind: 'licensed',
  url: 'https://flowsmartly.com/_news/image?sha=' + 'a'.repeat(64),
  width: 1440,
  height: 810,
  alt: 'Editorial image description',
  credit: 'Example photographer',
  licenseName: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  sourceUrl: 'https://publisher.example.test/story-photo',
};

test('licensed editorial image and dimensions survive the feed projection', () => {
  const article = { ...item('source_summary'), editorialImage };
  assert.deepEqual(decodeNews(feed([article])), [article]);
});

test('malformed image data leaves an otherwise valid source summary readable', () => {
  const source = item('source_summary');
  for (const bad of [
    { width: 1199 },
    { height: 0 },
    { width: 1440.25 },
    { alt: '  ' },
    { credit: '' },
    { licenseName: '' },
    { licenseUrl: 'javascript:alert(1)' },
    { sourceUrl: 'https://person@example.test/photo' },
    { url: 'http://publisher.example.test/image' },
    { url: editorialImage.url.replace('flowsmartly.com', 'foreign.example.test') },
    { url: editorialImage.url + '&token=other' },
    { url: editorialImage.url.replace('/_news/image', '/media/pull') },
  ]) {
    assert.deepEqual(decodeNews(feed([{ ...source, editorialImage: { ...editorialImage, ...bad } }])), [source]);
  }
});

/** What the first-party newsroom must never claim: it is software, no AI, no writing. */
export const FIRST_PARTY_FORBIDDEN = [/flowagent/i, /original reporting/i, /\banalysis\b/i, /source-grounded/i];

test('the first-party words never say FlowAgent, original reporting or analysis', () => {
  for (const words of [FIRST_PARTY_NEWSROOM.name, FIRST_PARTY_NEWSROOM.description, FIRST_PARTY_NEWSROOM.author])
    for (const bad of FIRST_PARTY_FORBIDDEN) assert.doesNotMatch(words, bad);
});

test('the nav names the newsroom FlowSmartly News, headlines from public sources', () => {
  const nav = fs.readFileSync(path.join(here, '../src/components/public/nav.ts'), 'utf8');
  const line = nav.split('\n').find((l) => l.includes('href: ROUTES.news'));
  assert.ok(line, 'the nav has a news link');
  assert.match(line, /label: 'FlowSmartly News'/);
  assert.match(line, /description: 'Headlines from public sources'/);
  for (const bad of FIRST_PARTY_FORBIDDEN) assert.doesNotMatch(line, bad);
});

// ── NEWS-DESIGN r1 (2026-12-08) ─────────────────────────────────────────────────────────

test('a feed without the core view still gets one standfirst and no summary/source block in the body', () => {
  const { view, ...older } = item('source_summary', 3);
  const [decoded] = decodeNews(feed([older]));
  assert.equal(decoded.view.standfirst, 'The feed’s own description, capped.');
  assert.deepEqual(decoded.view.body, []);
  assert.equal(decoded.view.original.url, 'https://www.example-publisher.com/story-3');
});

test('the agency image and the native cover decode with their kind; an unknown kind is dropped', () => {
  const agency = { ...editorialImage, kind: 'agency', credit: 'Image: NASA', licenseName: 'Public domain (U.S. government work)', licenseUrl: 'https://www.nasa.gov/nasa-brand-center/images-and-media/' };
  const cover = { ...editorialImage, kind: 'cover', credit: 'FlowSmartly', licenseName: 'FlowSmartly News cover', licenseUrl: 'https://flowsmartly.com/news', sourceUrl: 'https://flowsmartly.com/news', width: 1200, height: 675 };
  for (const image of [agency, cover]) {
    const [decoded] = decodeNews(feed([{ ...item('source_summary'), editorialImage: image }]));
    assert.deepEqual(decoded.editorialImage, image);
  }
  const [unknown] = decodeNews(feed([{ ...item('source_summary'), editorialImage: { ...editorialImage, kind: 'stock' } }]));
  assert.equal(unknown.editorialImage, undefined);
});

test('human dates and plurals: the same cases as the core (news-dates.test.ts)', () => {
  const now = new Date('2026-12-08T15:00:00Z');
  assert.equal(newsRelativeDate('2026-12-08T14:59:40Z', now), 'Just now');
  assert.equal(newsRelativeDate('2026-12-08T14:59:00Z', now), '1 minute ago');
  assert.equal(newsRelativeDate('2026-12-08T14:15:00Z', now), '45 minutes ago');
  assert.equal(newsRelativeDate('2026-12-08T14:00:00Z', now), '1 hour ago');
  assert.equal(newsRelativeDate('2026-12-08T12:00:00Z', now), '3 hours ago');
  assert.equal(newsRelativeDate('2026-12-06T12:00:00Z', now), 'Dec 6');
  assert.equal(newsRelativeDate('2025-12-06T12:00:00Z', now), 'Dec 6, 2025');
  assert.equal(newsLongDate('2026-12-08T03:48:00Z'), 'December 8, 2026');
  assert.equal(newsCount(1, 'source', 'sources'), '1 source');
  assert.equal(newsCount(2, 'source', 'sources'), '2 sources');
});

test('related stories are three others from the same topic', () => {
  const articles = decodeNews(feed([1, 2, 3, 4, 5].map((n) => ({ ...item('source_summary', n), slug: `story-${n}` }))));
  const related = relatedNews(articles, articles[0]);
  assert.equal(related.length, 3);
  assert.ok(related.every((a) => a.slug !== articles[0].slug && a.editorial.category === 'science'));
});

test('the newsroom page never prints a raw GMT string, a Researched time or the decorative wave on an article', () => {
  const hub = fs.readFileSync(path.join(here, '../src/components/public/news/news-hub.tsx'), 'utf8');
  assert.doesNotMatch(hub, /toUTCString|Researched/);
  assert.doesNotMatch(hub, /sources\}?\s*sources|\.length\} sources/);
});

// NEWS-DESIGN r2: the core feed gains a top-level `withdrawn` list. Older feeds do not carry
// it, and neither its absence nor a malformed entry may cost the reader the newsroom.
const WITHDRAWN = [
  { slug: 'story-withdrawn-1', at: '2026-12-08T10:00:00.000Z', note: 'The publisher retracted the report.' },
];

test('the decoder accepts a feed carrying withdrawn, and reads each withdrawal', () => {
  const value = { ...feed([item('source_summary')]), withdrawn: WITHDRAWN };
  assert.equal(decodeNews(value).length, 1);
  assert.deepEqual(decodeWithdrawn(value), WITHDRAWN);
  assert.equal(newsLongDate(decodeWithdrawn(value)[0].at), 'December 8, 2026');
});

test('a feed without withdrawn decodes as before, with no withdrawals', () => {
  const value = feed([item('source_summary')]);
  assert.equal('withdrawn' in value, false);
  assert.equal(decodeNews(value).length, 1);
  assert.deepEqual(decodeWithdrawn(value), []);
  assert.deepEqual(decodeWithdrawn(null), []);
  assert.deepEqual(decodeWithdrawn({ ...value, withdrawn: null }), []);
});

test('a malformed withdrawal is dropped; the rest of the list and the feed survive', () => {
  const value = {
    ...feed([item('source_summary')]),
    withdrawn: [
      ...WITHDRAWN,
      { slug: 'Bad Slug', at: '2026-12-08T10:00:00.000Z', note: 'x' },
      { slug: 'no-date', at: 'yesterday', note: 'x' },
      { slug: 'no-note', at: '2026-12-08T10:00:00.000Z' },
      null,
      'story-withdrawn-2',
    ],
  };
  assert.equal(decodeNews(value).length, 1);
  assert.deepEqual(decodeWithdrawn(value), WITHDRAWN);
});

test('a withdrawn address says so honestly, with its note, its date and a way back', () => {
  const hub = fs.readFileSync(path.join(here, '../src/components/public/news/news-hub.tsx'), 'utf8');
  assert.match(hub, /This article was withdrawn/);
  assert.match(hub, /withdrawal\.note/);
  assert.match(hub, /newsLongDate\(withdrawal\.at\)/);
  assert.match(hub, /<Link href="\/news"[^>]*>Latest news<\/Link>/);
});

// Live 2026-12-08: "Open news feed" was an in-app <Link> to /_news/feed.json. The app's router
// opened it as one of its own pages and drew the export's 404, although the server answers 200.
// A server-only resource (an underscore path, or a file with an extension) is never an in-app
// route, so no <Link> anywhere in the export may point at one.
test('no in-app link points at a server-only file', () => {
  const src = path.join(here, '..', 'src');
  const files = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(tsx|ts)$/.test(entry.name)) files.push(full);
    }
  };
  walk(src);
  const serverOnly = /<Link\b[^>]*\bhref=\{?\s*["'`](\/_[^"'`]*|\/[^"'`?#]*\.[a-z0-9]{2,5})["'`]/g;
  const found = [];
  for (const file of files) {
    for (const m of fs.readFileSync(file, 'utf8').matchAll(serverOnly)) {
      found.push(`${path.relative(src, file).split(path.sep).join('/')}: ${m[1]}`);
    }
  }
  assert.ok(files.length > 50, 'the export source was found');
  assert.deepEqual(found, []);
});
