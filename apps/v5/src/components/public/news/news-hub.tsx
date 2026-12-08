import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, useLocalSearchParams, usePathname } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ViewStyle } from "react-native";
import { ImageAsset } from "../media";
import { PageShell } from "../page-shell";
import { SITE } from "../seo";
import {
  Heading,
  OpenSection as Section,
  SectionLabel,
  useTypeScale,
} from "../ui";
import { useTokens } from "@/theme/v5-theme-provider";
import { useLayout } from "@/theme/use-responsive";
import { softFill } from "@/theme/tokens";
import {
  articleCanonicalPath,
  articleHref,
  decodeNews,
  decodeNewsroom,
  decodeWithdrawn,
  FIRST_PARTY_NEWSROOM,
  isStagedNewsTopic,
  newsCount,
  newsLongDate,
  newsRelativeDate,
  newsroomTopics,
  relatedNews,
  selectNews,
  TOPIC_LABELS,
  type NewsArticle,
  type NewsBlock,
  type NewsEditorialImage,
  type Newsroom,
  type NewsWithdrawal,
} from "@/lib/news";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const TOPIC_DESCRIPTIONS: Record<string, string> = {
  briefing: "Browse the daily briefing of public news headlines by UTC date, with a link to the original reporting for every story.",
  science: "Read science headlines from public sources, with links to the original publishers and the dates they reported each story.",
  "ai-race": "Follow public reporting on AI companies, models, and competition. Each headline links to its original publisher.",
  banking: "Find banking headlines from public sources with publication dates and direct links to the original stories.",
  business: "Browse business headlines and public reporting on companies and markets. Each story links to its original publisher.",
  technology: "Follow technology headlines from public sources, with publication dates and links to the original reporting.",
  marketing: "Browse public marketing news on advertising, audience measurement, and digital publishing.",
  entrepreneurship: "Follow public news about starting a business, entrepreneurship, funding, and new ventures.",
  "business-automation": "Read public news about business automation, workflow tools, and how teams use them.",
  "small-business": "Browse small business news from public sources, including policy, operating costs, and resources for employers.",
};

function useNews() {
  const [state, setState] = useState<{
    kind: "loading" | "ready" | "failed";
    articles: NewsArticle[];
    newsroom: Newsroom;
    withdrawn: NewsWithdrawal[];
  }>({ kind: "loading", articles: [], newsroom: FIRST_PARTY_NEWSROOM, withdrawn: [] });
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const embedded =
      attempt === 0 && typeof document !== "undefined"
        ? document.getElementById("flowagent-public-news")?.textContent
        : null;
    const load = embedded
      ? Promise.resolve().then(() => JSON.parse(embedded) as unknown)
      : fetch("/_news/feed.json", { signal: controller.signal }).then(
          async (response) => {
            if (!response.ok) throw new Error();
            return (await response.json()) as unknown;
          },
        );
    load
      .then((feed) =>
        setState({
          kind: "ready",
          articles: decodeNews(feed),
          newsroom: decodeNewsroom(feed),
          withdrawn: decodeWithdrawn(feed),
        }),
      )
      .catch(() => {
        if (!controller.signal.aborted)
          setState({ kind: "failed", articles: [], newsroom: FIRST_PARTY_NEWSROOM, withdrawn: [] });
      });
    return () => controller.abort();
  }, [attempt]);
  return {
    ...state,
    retry: () => {
      setState({ kind: "loading", articles: [], newsroom: FIRST_PARTY_NEWSROOM, withdrawn: [] });
      retry((x) => x + 1);
    },
  };
}

/** Rows of `columns` cards; the last row is padded with empty cells so no card stretches. */
function rows<T>(items: readonly T[], columns: number): (T | null)[][] {
  const out: (T | null)[][] = [];
  for (let i = 0; i < items.length; i += columns) {
    const row: (T | null)[] = items.slice(i, i + columns);
    while (row.length < columns) row.push(null);
    out.push(row);
  }
  return out;
}

function imageCredit(image: NewsEditorialImage): string {
  if (image.kind === "cover") return "FlowSmartly News";
  return image.credit;
}

export function NewsHub({
  topic,
  article = false,
  briefing = false,
}: {
  topic?: string;
  article?: boolean;
  briefing?: boolean;
}) {
  const t = useTokens(),
    l = useLayout(),
    type = useTypeScale();
  const columns = l.isPhone ? 1 : l.isTablet ? 2 : 3;
  const styles = useMemo(
    () =>
      StyleSheet.create({
        page: { gap: 28 },
        intro: { gap: 14 },
        tabs: { flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" },
        // Below BP.chipRow the tabs are one row that scrolls sideways. It reaches the viewport
        // edges (the open section's gutter is l.gutter) so a cut-off chip says "there is more".
        tabScroller: { flexGrow: 0, marginHorizontal: -l.gutter },
        tabScrollRow: { flexDirection: "row", gap: 8, alignItems: "center", paddingHorizontal: l.gutter },
        tab: {
          display: "flex",
          minHeight: 44,
          justifyContent: "center",
          paddingHorizontal: 16,
          paddingVertical: 10,
          borderRadius: 999,
          borderWidth: 1,
          borderColor: t.border,
          backgroundColor: t.surface,
          ...type.bodySm,
          color: t.text,
          fontWeight: "600",
        },
        tabFixed: { flexShrink: 0 },
        tabOn: { backgroundColor: t.brand, borderColor: t.brand, color: t.textOnBrand },
        search: {
          color: t.text,
          backgroundColor: t.surfaceMuted,
          borderColor: t.border,
          borderWidth: 1,
          borderRadius: 14,
          minHeight: 52,
          paddingHorizontal: 18,
          fontSize: 16,
          width: "100%",
        },
        chip: {
          alignSelf: "flex-start",
          paddingHorizontal: 10,
          paddingVertical: 3,
          borderRadius: 999,
          backgroundColor: softFill(t.brand, t),
          color: t.brand,
          fontSize: 12,
          fontWeight: "700",
          letterSpacing: 0.4,
          textTransform: "uppercase",
        },
        metaRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 },
        meta: { ...type.caption, color: t.textMuted },
        lead: {
          flexDirection: l.isPhone ? "column" : "row",
          gap: l.isPhone ? 16 : 32,
          alignItems: l.isPhone ? "stretch" : "center",
        },
        leadImage: {
          flexGrow: l.isPhone ? 0 : 3,
          flexShrink: 1,
          flexBasis: l.isPhone ? "auto" : 0,
          minWidth: 0,
        },
        leadText: {
          flexGrow: l.isPhone ? 0 : 2,
          flexShrink: 1,
          flexBasis: l.isPhone ? "auto" : 0,
          minWidth: 0,
          gap: 12,
        },
        image16x9: {
          width: "100%",
          aspectRatio: 16 / 9,
          borderRadius: l.radius,
          backgroundColor: t.surfaceMuted,
        },
        gridRow: { flexDirection: "row", gap: 24 },
        card: {
          flexGrow: 1,
          flexShrink: 1,
          flexBasis: 0,
          minWidth: 0,
          gap: 10,
        },
        reader: { maxWidth: 760, width: "100%", alignSelf: "center", gap: 20 },
        standfirst: { ...type.body, fontSize: l.isPhone ? 19 : 21, lineHeight: l.isPhone ? 29 : 32, color: t.textMuted },
        paragraph: { ...type.body, color: t.text, lineHeight: 30 },
        listRow: { flexDirection: "row", gap: 10 },
        quote: { borderLeftWidth: 4, borderColor: t.brand, paddingLeft: 16, gap: 8 },
        caption: { ...type.caption, color: t.textMuted, marginTop: 8 },
        button: {
          display: "flex",
          alignSelf: "flex-start",
          minHeight: 48,
          justifyContent: "center",
          paddingHorizontal: 22,
          borderRadius: 12,
          backgroundColor: t.brand,
          color: t.textOnBrand,
          fontWeight: "700",
          fontSize: 16,
        },
        facts: {
          borderWidth: 1,
          borderColor: t.border,
          borderRadius: l.radius,
          padding: 20,
          gap: 10,
          backgroundColor: t.surfaceRaised,
        },
        factRow: { flexDirection: "row", gap: 16 },
        factKey: { ...type.bodySm, color: t.textMuted, width: 96 },
        factValue: { ...type.bodySm, color: t.text, flexShrink: 1, minWidth: 0 },
        link: { ...type.bodySm, color: t.brand, fontWeight: "600" },
        small: { gap: 8, borderTopWidth: 1, borderColor: t.border, paddingTop: 20 },
        smallHeading: { ...type.bodySm, fontWeight: "700", color: t.text },
        empty: {
          borderWidth: 1,
          borderColor: t.border,
          borderRadius: l.radius,
          padding: l.sectionPad,
          gap: 12,
          backgroundColor: t.surfaceRaised,
        },
        skeleton: { backgroundColor: t.surfaceMuted, borderRadius: 8 },
      }),
    [t, l, type],
  );
  const params = useLocalSearchParams<{ slug?: string; date?: string }>();
  const tabScroll = useRef<ScrollView>(null);
  const pathname = usePathname();
  const news = useNews();
  const newsroom = news.newsroom;
  const firstParty = newsroom.kind === "first_party";
  const emptyStagedTopic = firstParty && isStagedNewsTopic(topic) &&
    !news.articles.some((entry) => entry.editorial.category === topic);
  const [query, setQuery] = useState("");
  const chosen = article
    ? news.articles.find((a) => a.slug === params.slug)
    : undefined;
  const withdrawal = article && !chosen
    ? news.withdrawn.find((w) => w.slug === params.slug)
    : undefined;
  const image = chosen?.editorialImage;
  const modifiedTime = chosen?.editorial.corrections.at(-1)?.at;
  const date =
    briefing && typeof params.date === "string" ? params.date : undefined;
  const title = article
    ? (chosen?.title ?? (withdrawal ? "This article was withdrawn" : `Read ${newsroom.name}`))
    : briefing
      ? "The daily briefing"
      : topic
        ? (TOPIC_LABELS[topic] ?? "News")
        : newsroom.name;
  const filtered = selectNews(news.articles, query, topic, date);
  const dates = [
    ...new Set(
      news.articles.map((a) =>
        new Date(a.publishedAt).toISOString().slice(0, 10),
      ),
    ),
  ];
  const canonical = chosen
    ? articleCanonicalPath(chosen, newsroom)
    : briefing && date
      ? `/news/briefing?date=${encodeURIComponent(date)}`
      : undefined;
  const canonicalOrigin = newsroom.site?.origin ?? SITE.origin;
  const canonicalUrl = `${canonicalOrigin}${canonical ?? pathname}`;
  const sectionDescription = firstParty
    ? TOPIC_DESCRIPTIONS[briefing ? "briefing" : (topic ?? "")]
    : undefined;
  const description = chosen?.excerpt ?? sectionDescription ?? newsroom.description;
  const jsonLd = chosen
    ? [
        {
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          headline: chosen.title,
          description,
          datePublished: chosen.publishedAt,
          ...(modifiedTime ? { dateModified: modifiedTime } : {}),
          url: canonicalUrl,
          mainEntityOfPage: canonicalUrl,
          articleSection: chosen.editorial.category,
          author: { "@type": "Organization", name: newsroom.author },
          citation: chosen.editorial.sources.map((s) => s.url),
          ...(firstParty && chosen.editorial.mode === "source_summary"
            ? { isBasedOn: chosen.editorial.sources[0]?.url }
            : {}),
          ...(image
            ? {
                image: {
                  "@type": "ImageObject",
                  contentUrl: image.url,
                  width: image.width,
                  height: image.height,
                  caption: image.alt,
                  creditText: image.credit,
                  license: image.licenseUrl,
                  isBasedOn: image.sourceUrl,
                },
              }
            : {}),
        },
      ]
    : [
        {
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: newsroom.name,
          url: canonicalUrl,
        },
      ];
  const now = new Date();
  const tabItems = [
    { key: "latest", href: "/news", label: "Latest", on: !topic && !briefing },
    ...newsroomTopics(newsroom).map((key) => ({
      key,
      href: `/news/${key}`,
      label: TOPIC_LABELS[key],
      on: topic === key,
    })),
    { key: "briefing", href: "/news/briefing", label: "Daily briefings", on: briefing },
  ];
  const activeTab = tabItems.findIndex((x) => x.on);
  // The scrolling chip row opens with the reader's own topic in view, centred where the row
  // allows. Measured from the painted boxes, so a font that loads late cannot strand it.
  useIsomorphicLayoutEffect(() => {
    if (!l.isChipScroll || activeTab < 0) return;
    const scroller = (tabScroll.current as unknown as { getScrollableNode?: () => unknown } | null)
      ?.getScrollableNode?.() as HTMLElement | undefined;
    if (!scroller || typeof scroller.querySelectorAll !== "function") return;
    const chip = scroller.querySelectorAll("a")[activeTab];
    if (!chip) return;
    const box = scroller.getBoundingClientRect();
    const at = chip.getBoundingClientRect();
    scroller.scrollLeft += at.left - box.left - (box.width - at.width) / 2;
  }, [l.isChipScroll, activeTab, tabItems.length]);
  const tabLinks = tabItems.map((x) => (
    <Link
      key={x.key}
      href={x.href as never}
      style={[styles.tab, l.isChipScroll ? styles.tabFixed : {}, x.on ? styles.tabOn : {}]}
    >
      {x.label}
    </Link>
  ));

  const meta = (a: NewsArticle, long = false) => (
    <View style={styles.metaRow}>
      <Link href={`/news/${a.editorial.category}` as never}>
        <Text style={styles.chip}>{TOPIC_LABELS[a.editorial.category]}</Text>
      </Link>
      <Text style={styles.meta}>
        {a.view.publisher} ·{" "}
        {long ? newsLongDate(a.publishedAt) : newsRelativeDate(a.publishedAt, now)}
      </Text>
    </View>
  );
  const picture = (a: NewsArticle, priority = false) =>
    a.editorialImage ? (
      <Link href={articleHref(a.slug) as never} accessibilityLabel={a.title}>
        <ImageAsset
          source={{ uri: a.editorialImage.url }}
          style={styles.image16x9}
          alt={a.editorialImage.alt}
          contentFit="cover"
          priority={priority ? "high" : "normal"}
        />
      </Link>
    ) : (
      <View style={styles.image16x9} />
    );
  const card = (a: NewsArticle) => (
    <View key={a.id} style={styles.card}>
      {picture(a)}
      {meta(a)}
      <Link href={articleHref(a.slug) as never}>
        <Text numberOfLines={3} style={[type.h3, { fontSize: 19, lineHeight: 26 }]}>
          {a.title}
        </Text>
      </Link>
      {a.view.standfirst ?? a.excerpt ? (
        <Text numberOfLines={2} style={[type.bodySm, { color: t.textMuted }]}>
          {a.view.standfirst ?? a.excerpt}
        </Text>
      ) : null}
    </View>
  );
  const grid = (items: readonly NewsArticle[]) => (
    <View style={{ gap: 32 }}>
      {rows(items, columns).map((row, r) => (
        <View key={r} style={styles.gridRow}>
          {row.map((a, c) => (a ? card(a) : <View key={`pad-${c}`} style={styles.card} />))}
        </View>
      ))}
    </View>
  );
  const runs = (paragraph: NewsBlock extends infer B ? B extends { paragraphs: infer P } ? P extends (infer Q)[] ? Q : never : never : never) =>
    paragraph.runs.map((run, r) =>
      run.href ? (
        <Link key={r} href={run.href as never} target="_blank" style={{ color: t.brand, textDecorationLine: "underline" }}>
          {run.text}
        </Link>
      ) : (
        <Text key={r} style={{ fontWeight: run.bold ? "700" : "400", fontStyle: run.italic ? "italic" : "normal" }}>
          {run.text}
        </Text>
      ),
    );
  const block = (b: NewsBlock, index: number) => {
    if (b.type === "heading")
      return (
        <Heading key={index} level={b.level === 3 ? 3 : 2} style={b.level === 3 ? { ...type.h3, fontSize: 20 } : type.h3}>
          {b.text}
        </Heading>
      );
    if (b.style === "bulleted" || b.style === "numbered")
      return (
        <View key={index} style={{ gap: 8 }}>
          {b.paragraphs.map((p, i) => (
            <View key={i} style={styles.listRow}>
              <Text style={styles.paragraph}>{b.style === "numbered" ? `${i + 1}.` : "•"}</Text>
              <Text selectable style={[styles.paragraph, { flexShrink: 1, minWidth: 0 }]}>{runs(p)}</Text>
            </View>
          ))}
        </View>
      );
    if (b.style === "quote")
      return (
        <View key={index} style={styles.quote}>
          {b.paragraphs.map((p, i) => (
            <Text key={i} selectable style={[styles.paragraph, { fontStyle: "italic", color: t.textMuted }]}>
              {runs(p)}
            </Text>
          ))}
        </View>
      );
    return b.paragraphs.map((p, i) => (
      <Text key={`${index}-${i}`} selectable style={styles.paragraph}>
        {runs(p)}
      </Text>
    ));
  };
  const skeleton = (
    <View accessibilityRole="progressbar" accessibilityLabel="Loading stories" style={{ gap: 32 }}>
      {!article && (
        <View style={styles.lead}>
          <View style={[styles.leadImage]}>
            <View style={styles.image16x9} />
          </View>
          <View style={styles.leadText}>
            <View style={[styles.skeleton, { width: 120, height: 18 }]} />
            <View style={[styles.skeleton, { width: "92%", height: 30 }]} />
            <View style={[styles.skeleton, { width: "70%", height: 30 }]} />
            <View style={[styles.skeleton, { width: "85%", height: 18 }]} />
          </View>
        </View>
      )}
      {article ? (
        <View style={styles.reader}>
          <View style={styles.image16x9} />
          <View style={[styles.skeleton, { width: "60%", height: 18 }]} />
          <View style={[styles.skeleton, { width: "95%", height: 36 }]} />
          <View style={[styles.skeleton, { width: "80%", height: 22 }]} />
        </View>
      ) : (
        <View style={{ gap: 32 }}>
          {rows([0, 1, 2], columns).slice(0, 1).map((row, r) => (
            <View key={r} style={styles.gridRow}>
              {row.map((_, c) => (
                <View key={c} style={styles.card}>
                  <View style={styles.image16x9} />
                  <View style={[styles.skeleton, { width: "50%", height: 16 }]} />
                  <View style={[styles.skeleton, { width: "90%", height: 22 }]} />
                </View>
              ))}
            </View>
          ))}
        </View>
      )}
    </View>
  );
  const shareUrl = chosen ? `${SITE.origin}${articleHref(chosen.slug)}` : "";
  const shares = chosen
    ? [
        { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}` },
        { label: "X", href: `https://x.com/intent/post?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(chosen.title)}` },
        { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}` },
        { label: "Email", href: `mailto:?subject=${encodeURIComponent(chosen.title)}&body=${encodeURIComponent(shareUrl)}` },
      ]
    : [];
  const related = chosen ? relatedNews(news.articles, chosen) : [];
  const noArt = "none" as const;
  const unavailable = (
    <View style={styles.empty}>
      <Heading level={2} style={type.h3}>
        The newsroom is temporarily unavailable.
      </Heading>
      <Text style={type.body}>We couldn’t load published stories. Please try again.</Text>
      <Pressable accessibilityRole="button" onPress={news.retry} style={styles.button as ViewStyle}>
        <Text style={{ color: t.textOnBrand, fontWeight: "700" }}>Try again</Text>
      </Pressable>
    </View>
  );
  const listing = (
    <View style={{ gap: 28 }}>
      {briefing && (
        <View style={styles.tabs}>
          {dates.map((day) => (
            <Link
              key={day}
              href={`/news/briefing?date=${day}` as never}
              style={[styles.tab, date === day ? styles.tabOn : {}]}
            >
              {`${newsLongDate(`${day}T12:00:00Z`)} · ${newsCount(
                news.articles.filter((a) => new Date(a.publishedAt).toISOString().startsWith(day)).length,
                "story",
                "stories",
              )}`}
            </Link>
          ))}
        </View>
      )}
      <Text accessibilityLiveRegion="polite" style={styles.meta}>
        {date ? `${newsLongDate(`${date}T12:00:00Z`)} · ` : ""}
        {newsCount(filtered.length, "story", "stories")}
      </Text>
      {!filtered.length ? (
        <View style={styles.empty}>
          <Heading level={2} style={type.h3}>
            {query
              ? "No stories match your search."
              : topic
                ? `No ${TOPIC_LABELS[topic] ?? "topic"} stories yet.`
                : "No stories yet."}
          </Heading>
          <Text style={type.body}>
            {query
              ? "Try another word, topic or date."
              : "New stories from public sources are published through the day. This page fills in as they arrive."}
          </Text>
          {topic || query ? (
            <Link href="/news" style={styles.link}>See the latest stories →</Link>
          ) : null}
        </View>
      ) : (
        <>
          {(() => {
            const lead = filtered[0] as NewsArticle;
            return (
              <View style={styles.lead}>
                <View style={styles.leadImage}>{picture(lead, true)}</View>
                <View style={styles.leadText}>
                  {meta(lead)}
                  <Link href={articleHref(lead.slug) as never}>
                    <Heading level={2} style={[type.h2, { fontSize: l.isPhone ? 26 : 32, lineHeight: l.isPhone ? 32 : 40 }]}>
                      {lead.title}
                    </Heading>
                  </Link>
                  {lead.view.standfirst ?? lead.excerpt ? (
                    <Text numberOfLines={4} style={[type.body, { color: t.textMuted }]}>
                      {lead.view.standfirst ?? lead.excerpt}
                    </Text>
                  ) : null}
                </View>
              </View>
            );
          })()}
          {filtered.length > 1 && grid(filtered.slice(1))}
        </>
      )}
      <Text style={styles.meta}>
        {firstParty
          ? "Stories from public sources, each linked to its publisher. Federal agencies’ public-domain releases are carried in full."
          : "Created by FlowAgent using public sources. Source timestamps and corrections stay attached to every story."}
      </Text>
    </View>
  );

  return (
    <PageShell
      title={firstParty && !article && !topic && !briefing ? newsroom.name : title}
      description={description}
      cta={false}
      canonicalPath={canonical}
      canonicalOrigin={canonicalOrigin}
      type={chosen ? "article" : "website"}
      jsonLd={jsonLd}
      noIndex={emptyStagedTopic || newsroom.site?.noIndex === true || (news.kind === "ready" && article && !chosen)}
      followOnNoIndex={emptyStagedTopic || newsroom.site?.noIndex === true}
      image={image?.url ?? (firstParty ? null : undefined)}
      imageAlt={image?.alt}
      imageDimensions={image}
      article={chosen
        ? { publishedTime: chosen.publishedAt, modifiedTime, section: chosen.editorial.category }
        : undefined}
    >
      <Section art={article ? noArt : undefined}>
        {/*
          The listing shares the intro's section. It used to open a section of its own, and the
          two sections' padding painted an empty band (80px at 390, 152px at 1440) between the
          search box and the story count.
        */}
        <View style={styles.page}>
          <View style={styles.intro}>
            {!article && (
              <>
                <SectionLabel>{newsroom.name.toUpperCase()}</SectionLabel>
                <Heading level={1} style={type.h1}>
                  {title}
                </Heading>
                <Text style={[type.body, { color: t.textMuted }]}>
                  {sectionDescription ?? newsroom.description}
                </Text>
                {l.isChipScroll ? (
                  <ScrollView
                    ref={tabScroll}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    accessibilityRole="tablist"
                    style={styles.tabScroller}
                    contentContainerStyle={styles.tabScrollRow}
                  >
                    {tabLinks}
                  </ScrollView>
                ) : (
                  <View style={styles.tabs} accessibilityRole="tablist">
                    {tabLinks}
                  </View>
                )}
                <TextInput
                  accessibilityLabel="Search published news"
                  placeholder="Search stories, companies and topics"
                  placeholderTextColor={t.textMuted}
                  value={query}
                  onChangeText={setQuery}
                  style={styles.search}
                />
              </>
            )}
            {article && (
              <Link href="/news" style={styles.link}>
                ← {newsroom.name}
              </Link>
            )}
          </View>
          {!article && news.kind === "loading" && skeleton}
          {!article && news.kind === "failed" && unavailable}
          {!article && news.kind === "ready" && listing}
        </View>
      </Section>
      {article && news.kind === "loading" && <Section art={noArt}>{skeleton}</Section>}
      {article && news.kind === "failed" && <Section art={noArt}>{unavailable}</Section>}
      {news.kind === "ready" &&
        article &&
        (chosen ? (
          <Section art={noArt}>
            <View style={styles.reader}>
              {image && (
                <View>
                  <ImageAsset
                    source={{ uri: image.url }}
                    style={styles.image16x9}
                    alt={image.alt}
                    priority="high"
                    contentFit="cover"
                  />
                  <Text style={styles.caption}>
                    {image.kind === "licensed" ? (
                      <>
                        <Link href={image.sourceUrl as never} target="_blank" style={styles.caption}>
                          {image.credit}
                        </Link>
                        {" · "}
                        <Link href={image.licenseUrl as never} target="_blank" style={styles.caption}>
                          {image.licenseName}
                        </Link>
                      </>
                    ) : (
                      imageCredit(image)
                    )}
                  </Text>
                </View>
              )}
              {meta(chosen, true)}
              <Heading level={1} style={[type.h1, { fontSize: l.isPhone ? 30 : 40, lineHeight: l.isPhone ? 38 : 50 }]}>
                {chosen.title}
              </Heading>
              {chosen.view.standfirst ? (
                <Text style={styles.standfirst}>{chosen.view.standfirst}</Text>
              ) : null}
              {chosen.view.body.map(block)}
              {chosen.view.original && (
                <Link href={chosen.view.original.url as never} target="_blank" style={styles.button}>
                  {chosen.view.reuse === "public_domain_us_gov" ? "Read the original at " : "Read the full story at "}
                  {chosen.view.original.publisher} ↗
                </Link>
              )}
              <View style={styles.facts} accessibilityLabel="Story facts">
                <View style={styles.factRow}>
                  <Text style={styles.factKey}>Source</Text>
                  <Text style={styles.factValue}>{chosen.view.publisher}</Text>
                </View>
                <View style={styles.factRow}>
                  <Text style={styles.factKey}>Published</Text>
                  <Text style={styles.factValue}>{newsLongDate(chosen.publishedAt)}</Text>
                </View>
                <View style={styles.factRow}>
                  <Text style={styles.factKey}>Topic</Text>
                  <Link href={`/news/${chosen.editorial.category}` as never} style={[styles.factValue, { color: t.brand }]}>
                    {TOPIC_LABELS[chosen.editorial.category]}
                  </Link>
                </View>
              </View>
              <View style={[styles.metaRow, { gap: 16 }]}>
                <Text style={styles.smallHeading}>Share</Text>
                {shares.map((one) => (
                  <Link key={one.label} href={one.href as never} target="_blank" style={styles.link}>
                    {one.label}
                  </Link>
                ))}
              </View>
              <View style={styles.small}>
                <Text accessibilityRole="header" style={styles.smallHeading}>
                  Sources & evidence
                </Text>
                {chosen.editorial.sources.map((source) => (
                  <Text key={source.url} style={styles.meta}>
                    <Link href={source.url as never} target="_blank" style={[styles.meta, { color: t.brand }]}>
                      {source.title}
                    </Link>
                    {` — ${source.publisher}${source.publishedAt ? `, ${newsLongDate(source.publishedAt)}` : ""}`}
                  </Text>
                ))}
                {chosen.editorial.uncertainty.length > 0 && (
                  <>
                    <Text accessibilityRole="header" style={styles.smallHeading}>
                      What remains uncertain
                    </Text>
                    {chosen.editorial.uncertainty.map((line, i) => (
                      <Text key={i} style={styles.meta}>{line}</Text>
                    ))}
                  </>
                )}
                <Text accessibilityRole="header" style={styles.smallHeading}>
                  Corrections
                </Text>
                {chosen.editorial.corrections.length ? (
                  chosen.editorial.corrections.map((one, i) => (
                    <Text key={i} style={styles.meta}>
                      {newsLongDate(one.at)} — {one.note}
                    </Text>
                  ))
                ) : (
                  <Text style={styles.meta}>No corrections.</Text>
                )}
              </View>
            </View>
          </Section>
        ) : withdrawal ? (
          <Section art={noArt}>
            <View style={styles.empty}>
              <Heading level={1} style={type.h3}>
                This article was withdrawn
              </Heading>
              <Text style={styles.meta}>Withdrawn on {newsLongDate(withdrawal.at)}</Text>
              {withdrawal.note ? <Text style={type.body}>{withdrawal.note}</Text> : null}
              <Link href="/news" style={styles.link}>Latest news</Link>
            </View>
          </Section>
        ) : (
          <Section art={noArt}>
            <View style={styles.empty}>
              <Heading level={2} style={type.h3}>
                Article not found
              </Heading>
              <Text style={type.body}>This address has no published story.</Text>
              <Link href="/news" style={styles.link}>Browse the latest stories →</Link>
            </View>
          </Section>
        ))}
      {news.kind === "ready" && article && chosen && related.length > 0 && (
        <Section art={noArt}>
          <View style={{ gap: 20 }}>
            <Heading level={2} style={type.h3}>
              More in {TOPIC_LABELS[chosen.editorial.category]}
            </Heading>
            {grid(related)}
          </View>
        </Section>
      )}
    </PageShell>
  );
}
