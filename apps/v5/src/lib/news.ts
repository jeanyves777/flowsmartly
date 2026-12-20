/** Public snapshot contract. Deliberately contains no owner or workspace fields. */
const BASE_NEWS_TOPICS = [
  "science",
  "ai-race",
  "banking",
  "business",
  "technology",
] as const;
export const STAGED_NEWS_TOPICS = [
  "marketing",
  "entrepreneurship",
  "business-automation",
  "small-business",
] as const;
export const NEWS_TOPICS = [...BASE_NEWS_TOPICS, ...STAGED_NEWS_TOPICS] as const;
export const TOPIC_LABELS: Record<string, string> = {
  science: "Science",
  "ai-race": "The AI race",
  banking: "Banking",
  business: "Business",
  technology: "Technology",
  marketing: "Marketing",
  entrepreneurship: "Entrepreneurship",
  "business-automation": "Business automation",
  "small-business": "Small business",
};
export type NewsSource = {
  url: string;
  title: string;
  publisher: string;
  publishedAt: string | null;
  retrievedAt: string;
};
export type NewsBlock =
  | { type: "heading"; text: string; level: number; key?: string }
  | {
      type: "rich_text";
      key?: string;
      /** NEWS-DESIGN r1: one list item per paragraph, or one quotation. */
      style?: "bulleted" | "numbered" | "quote";
      paragraphs: {
        runs: {
          text: string;
          bold?: boolean;
          italic?: boolean;
          href?: string;
        }[];
      }[];
    };
export type NewsArticle = {
  id: string;
  slug: string;
  url: string;
  canonicalUrl?: string;
  title: string;
  excerpt: string | null;
  publishedAt: string;
  text: string;
  blocks?: NewsBlock[];
  editorialImage?: NewsEditorialImage;
  /** What a reader is shown — derived once by the core (`newsArticleView`), drawn here. */
  view: NewsArticleView;
  editorial: {
    storyKey: string;
    category: string;
    /** `source_summary`: a public source's own headline and feed excerpt (no AI). */
    mode: "reporting" | "analysis" | "source_summary";
    researchedAt: string;
    sources: NewsSource[];
    uncertainty: string[];
    corrections: { at: string; note: string }[];
  };
};
/**
 * Every article has an image (NEWS-DESIGN r1): `licensed` (asset-specific CC license),
 * `agency` (a public-domain U.S. agency's own image, "Image: <agency>"), or `cover` (the
 * native FlowSmartly News cover, made by FlowSmartly's own software).
 */
export type NewsEditorialImage = {
  kind: "licensed" | "agency" | "cover";
  url: string;
  width: number;
  height: number;
  alt: string;
  credit: string;
  licenseName: string;
  licenseUrl: string;
  sourceUrl: string;
};
export type NewsArticleView = {
  publisher: string;
  reuse: "public_domain_us_gov" | "excerpt_only";
  /** ONE lead, or null when it would repeat the headline or the body's opening. */
  standfirst: string | null;
  body: NewsBlock[];
  original: { publisher: string; url: string } | null;
};
/**
 * Who writes this newsroom, and its words — read from the feed's `_newsroom`, which the core
 * API derives from one fact (`newsroomWords`, flowsmartly-v5 `domains/websites/src/news.ts`).
 * flowsmartly.com/news is the first-party software newsroom, so its words are the default
 * before the feed is read (the static export) and whenever a feed does not say.
 */
export type Newsroom = {
  kind: "first_party" | "flowagent";
  name: string;
  description: string;
  author: string;
  site?: { origin: string; noIndex: boolean };
};
export const FIRST_PARTY_NEWSROOM: Newsroom = {
  kind: "first_party",
  name: "FlowSmartly News",
  description: "Headlines from public sources, each linked to its publisher.",
  author: "FlowSmartly",
};
export function decodeNewsroom(value: unknown): Newsroom {
  const raw = (value as { _newsroom?: Partial<Newsroom> } | null)?._newsroom;
  if (
    !raw ||
    (raw.kind !== "first_party" && raw.kind !== "flowagent") ||
    typeof raw.name !== "string" ||
    typeof raw.description !== "string" ||
    typeof raw.author !== "string"
  ) return FIRST_PARTY_NEWSROOM;

  const room = { kind: raw.kind, name: raw.name, description: raw.description, author: raw.author };
  if (
    room.kind === "flowagent" &&
    isPublicHttpsUrl(raw.site?.origin) &&
    new URL(raw.site.origin).origin === raw.site.origin
  ) {
    return { ...room, site: { origin: raw.site.origin, noIndex: raw.site.noIndex === true } };
  }
  return room;
}

export function newsroomTopics(room: Newsroom) {
  return room.kind === "first_party" ? NEWS_TOPICS : BASE_NEWS_TOPICS;
}

export function isStagedNewsTopic(topic: string | undefined) {
  return STAGED_NEWS_TOPICS.some((queuedTopic) => queuedTopic === topic);
}

/** A customer post's canonical comes from its governed publication snapshot. */
export function articleCanonicalPath(article: NewsArticle, room: Newsroom): string {
  const publishedPath = `/blog/${article.slug}`;
  return room.site && article.canonicalUrl === `${room.site.origin}${publishedPath}`
    ? publishedPath
    : articleHref(article.slug);
}

function isPublicHttpsUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

function hasText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isEditorialImageUrl(value: unknown): value is string {
  if (!isPublicHttpsUrl(value)) return false;
  const url = new URL(value);
  return url.origin === "https://flowsmartly.com" &&
    url.pathname === "/_news/image" &&
    /^\?sha=[a-f0-9]{64}$/.test(url.search) &&
    url.hash === "";
}

/** Unknown add-ons must leave the source-summary article readable. */
function decodeEditorialImage(value: unknown): NewsEditorialImage | undefined {
  if (!value || typeof value !== "object") return undefined;
  const image = value as Partial<NewsEditorialImage>;
  const kind = image.kind ?? "licensed";
  if (kind !== "licensed" && kind !== "agency" && kind !== "cover") return undefined;
  if (
    !isEditorialImageUrl(image.url) ||
    !isPublicHttpsUrl(image.sourceUrl) ||
    !isPublicHttpsUrl(image.licenseUrl) ||
    !hasText(image.alt) ||
    !hasText(image.credit) ||
    !hasText(image.licenseName) ||
    typeof image.width !== "number" ||
    !Number.isInteger(image.width) ||
    image.width < 1_200 ||
    typeof image.height !== "number" ||
    !Number.isInteger(image.height) ||
    image.height < 1
  ) return undefined;
  return {
    kind,
    url: image.url,
    width: image.width,
    height: image.height,
    alt: image.alt,
    credit: image.credit,
    licenseName: image.licenseName,
    licenseUrl: image.licenseUrl,
    sourceUrl: image.sourceUrl,
  };
}
/** The line that says what an item is: its publisher for a headline, its label otherwise. */
export function itemKind(a: NewsArticle): string {
  return a.editorial.mode === "source_summary"
    ? `From ${a.editorial.sources[0]?.publisher ?? "its publisher"}`
    : a.editorial.mode === "analysis"
      ? "Analysis"
      : "Reporting";
}
export function decodeNews(value: unknown): NewsArticle[] {
  const feed = value as { articles?: unknown } | null;
  if (!feed || !Array.isArray(feed.articles))
    throw new Error("News feed unavailable");
  return feed.articles.map((raw) => {
    const a = raw as NewsArticle;
    if (
      !a ||
      typeof a.id !== "string" ||
      typeof a.slug !== "string" ||
      !/^[a-z0-9-]+$/.test(a.slug) ||
      typeof a.title !== "string" ||
      typeof a.text !== "string" ||
      typeof a.publishedAt !== "string" ||
      !Number.isFinite(Date.parse(a.publishedAt)) ||
      !a.editorial ||
      !NEWS_TOPICS.includes(
        a.editorial.category as (typeof NEWS_TOPICS)[number],
      ) ||
      !["analysis", "reporting", "source_summary"].includes(a.editorial.mode) ||
      !Array.isArray(a.editorial.sources) ||
      !Array.isArray(a.editorial.uncertainty) ||
      !Array.isArray(a.editorial.corrections)
    )
      throw new Error("News feed unavailable");
    if (
      !Number.isFinite(Date.parse(a.editorial.researchedAt)) ||
      a.editorial.sources.length === 0 ||
      a.editorial.uncertainty.some((x) => typeof x !== "string") ||
      a.editorial.corrections.some(
        (x) => typeof x.note !== "string" || !Number.isFinite(Date.parse(x.at)),
      )
    )
      throw new Error("News feed unavailable");
    if (a.blocks !== undefined) {
      if (!Array.isArray(a.blocks)) throw new Error("News feed unavailable");
      for (const block of a.blocks) {
        if (block.type === "heading") {
          if (typeof block.text !== "string")
            throw new Error("News feed unavailable");
        } else if (block.type === "rich_text") {
          if (!Array.isArray(block.paragraphs))
            throw new Error("News feed unavailable");
          for (const paragraph of block.paragraphs)
            if (
              !Array.isArray(paragraph.runs) ||
              paragraph.runs.some((run) => typeof run.text !== "string")
            )
              throw new Error("News feed unavailable");
        } else throw new Error("News feed unavailable");
      }
    }
    for (const source of a.editorial.sources) {
      if (
        !isPublicHttpsUrl(source.url) ||
        typeof source.title !== "string" ||
        typeof source.publisher !== "string" ||
        !Number.isFinite(Date.parse(source.retrievedAt))
      )
        throw new Error("News feed unavailable");
    }
    const view = decodeView(a);
    if (a.editorialImage === undefined) return { ...a, view };
    const { editorialImage, ...article } = a;
    const image = decodeEditorialImage(editorialImage);
    return image ? { ...article, view, editorialImage: image } : { ...article, view };
  });
}

function validBlocks(value: unknown): value is NewsBlock[] {
  return (
    Array.isArray(value) &&
    value.every(
      (block: NewsBlock) =>
        (block?.type === "heading" && typeof block.text === "string") ||
        (block?.type === "rich_text" &&
          Array.isArray(block.paragraphs) &&
          block.paragraphs.every(
            (p) => Array.isArray(p.runs) && p.runs.every((run) => typeof run.text === "string"),
          )),
    )
  );
}

/** The core's view when the feed carries it; for an older feed, the same rule here. */
function decodeView(a: NewsArticle): NewsArticleView {
  const raw = (a as { view?: Partial<NewsArticleView> }).view;
  const source = a.editorial.sources[0];
  if (
    raw &&
    typeof raw.publisher === "string" &&
    (raw.reuse === "public_domain_us_gov" || raw.reuse === "excerpt_only") &&
    (raw.standfirst === null || typeof raw.standfirst === "string") &&
    validBlocks(raw.body)
  )
    return {
      publisher: raw.publisher,
      reuse: raw.reuse,
      standfirst: raw.standfirst,
      body: raw.body,
      original:
        raw.original && isPublicHttpsUrl(raw.original.url) && typeof raw.original.publisher === "string"
          ? { publisher: raw.original.publisher, url: raw.original.url }
          : null,
    };
  const body = (a.blocks ?? []).filter((b) => b.key !== "summary" && b.key !== "source");
  const excerpt = a.excerpt?.trim() ?? "";
  return {
    publisher: source?.publisher ?? "its publisher",
    reuse: "excerpt_only",
    standfirst: excerpt === "" || excerpt === a.title ? null : excerpt,
    body: a.editorial.mode === "source_summary" ? body : (a.blocks ?? []),
    original: source ? { publisher: source.publisher, url: source.url } : null,
  };
}

/**
 * A story taken down after publication, from the feed's top-level `withdrawn`. Its article is
 * gone from `articles`; this is what lets its address say so honestly instead of "not found".
 */
export type NewsWithdrawal = { slug: string; at: string; note: string };

/**
 * The feed's `withdrawn` list. Older feeds do not carry it, so its absence is an empty list,
 * and a malformed entry is dropped rather than failing the feed: a withdrawal notice is an
 * add-on, and must never turn the newsroom "temporarily unavailable".
 */
export function decodeWithdrawn(value: unknown): NewsWithdrawal[] {
  const raw = (value as { withdrawn?: unknown } | null)?.withdrawn;
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((entry: Partial<NewsWithdrawal> | null) =>
    entry &&
    typeof entry.slug === "string" &&
    /^[a-z0-9-]+$/.test(entry.slug) &&
    typeof entry.at === "string" &&
    Number.isFinite(Date.parse(entry.at)) &&
    typeof entry.note === "string"
      ? [{ slug: entry.slug, at: entry.at, note: entry.note.trim() }]
      : [],
  );
}

/** Up to `count` other stories from the same topic, newest first. */
export function relatedNews(articles: readonly NewsArticle[], chosen: NewsArticle, count = 3) {
  return articles
    .filter((a) => a.slug !== chosen.slug && a.editorial.category === chosen.editorial.category)
    .slice(0, count);
}

// Human dates and counts — the same rules as the core's `news-dates.ts`, held to the same
// cases by `scripts/news.test.mjs`. Readers never see a raw GMT string.
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "1 story", "2 stories". */
export function newsCount(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

/** "December 8, 2026" (UTC, the newsroom's day). */
export function newsLongDate(iso: string): string {
  const at = new Date(iso);
  if (!Number.isFinite(at.getTime())) return "";
  return `${MONTHS_LONG[at.getUTCMonth()]} ${at.getUTCDate()}, ${at.getUTCFullYear()}`;
}

/** "Just now", "5 minutes ago", "3 hours ago", then "Dec 8", or "Dec 8, 2025" in another year. */
export function newsRelativeDate(iso: string, now: Date = new Date()): string {
  const at = new Date(iso);
  if (!Number.isFinite(at.getTime())) return "";
  const minutes = Math.floor((now.getTime() - at.getTime()) / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${newsCount(minutes, "minute", "minutes")} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${newsCount(hours, "hour", "hours")} ago`;
  const day = `${MONTHS_SHORT[at.getUTCMonth()]} ${at.getUTCDate()}`;
  return at.getUTCFullYear() === now.getUTCFullYear() ? day : `${day}, ${at.getUTCFullYear()}`;
}
export function selectNews(
  articles: readonly NewsArticle[],
  query: string,
  topic?: string,
  date?: string,
) {
  const words = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  return articles.filter(
    (a) =>
      (!topic || a.editorial.category === topic) &&
      (!date || new Date(a.publishedAt).toISOString().slice(0, 10) === date) &&
      words.every((word) =>
        `${a.title} ${a.excerpt ?? ""} ${a.text}`
          .toLocaleLowerCase()
          .includes(word),
      ),
  );
}
export const articleHref = (slug: string) =>
  `/news/article?slug=${encodeURIComponent(slug)}`;
