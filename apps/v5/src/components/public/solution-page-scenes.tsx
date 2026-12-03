/** Route-authored solution presentations. Existing routes, capability data and execution authorities remain unchanged. */
import { useState, type ReactNode } from "react";
import { ScrollView, Text, View, type ViewStyle } from "react-native";
import { useRouter } from "expo-router";
import FontAwesome6 from "./font-awesome";
import { PageShell } from "./page-shell";
import { PublicPageExperience } from "./public-page-experience";
import { PublicPhonePreview } from "./public-page-scenes";
import {
  CommerceProductScene,
  CreativeProductPreview,
  OrchestrationProductScene,
} from "./home-product-scenes";
import { Media, ResponsiveArt } from "./media";
import { Reveal, usePublicMotionPaused } from "./motion";
import { breadcrumbJsonLd, faqJsonLd } from "./seo";
import { ROUTES } from "./nav";
import {
  Band,
  ButtonRow,
  FONT_SANS,
  Heading,
  OpenSection,
  PrimaryButton,
  SatinControl,
  SecondaryButton,
  SectionLabel,
  useTypeScale,
} from "./ui";
import { goToRegister, contactHref } from "@/lib/destinations";
import { hexToRgba, premiumTokens } from "@/theme/tokens";
import { useLayout } from "@/theme/use-responsive";
import { useTokens } from "@/theme/v5-theme-provider";

export type SolutionPageId =
  | "solutions"
  | "marketplace"
  | "phone"
  | "automation"
  | "domains"
  | "shop"
  | "local"
  | "video"
  | "website";
type Point = { title: string; body: string; icon?: string };
type Scenario = {
  key: string;
  eyebrow: string;
  heading: string;
  body: string;
  bullets: readonly string[];
  mockTitle: string;
  mockRows: readonly { icon: string; label: string; value: string }[];
};
export type SolutionPageContent = {
  features?: readonly Point[];
  steps?: readonly Point[];
  faq?: readonly { question: string; answer: string }[];
  prices?: readonly {
    key: string;
    tld: string;
    first: string;
    renew: string;
    note: string;
  }[];
  businesses?: readonly {
    key: string;
    label: string;
    icon: string;
    blurb: string;
  }[];
  scenarios?: readonly Scenario[];
  domainSearch?: ReactNode;
  phonePricing?: readonly string[];
  workflow?: readonly Point[];
  previews?: readonly {
    key: string;
    label: string;
    media: string;
    alt: string;
    note: string;
  }[];
  links?: readonly { label: string; href: string; note?: string }[];
};
const PAGES: Record<
  SolutionPageId,
  {
    path: string;
    name: string;
    eyebrow: string;
    headline: string;
    lede: string;
    scene: string;
    chapter: string;
    chapterBody: string;
    focus: readonly Point[];
    journey: readonly Point[];
    related: readonly { label: string; href: string }[];
  }
> = {
  solutions: {
    path: ROUTES.solutions,
    name: "Solutions",
    eyebrow: "YOUR BUSINESS. CONNECTED.",
    headline: "Start with the work. Bring the rest together.",
    lede: "Marketing, customer conversations, creative work and commerce belong in the same business story. Explore the tools and choose the workflow that matters to your team.",
    scene: "coordination",
    chapter: "A system shaped around your next move.",
    chapterBody:
      "Choose a business type to explore the existing walkthrough. The workspace signals below are illustrative sample data.",
    focus: [
      {
        title: "Create and communicate",
        body: "Bring media, campaigns and customer conversations into your workflow.",
        icon: "wand-magic-sparkles",
      },
      {
        title: "Build and sell",
        body: "Explore websites, domains and FlowShop for your online presence.",
        icon: "bag-shopping",
      },
      {
        title: "Coordinate the next step",
        body: "Use FlowAgent and automation to connect work with clear permissions and review.",
        icon: "diagram-project",
      },
    ],
    journey: [
      {
        title: "Find your starting point",
        body: "Choose the business activity you want to improve first.",
      },
      {
        title: "Prepare the work",
        body: "Use the tools and connected context available in your workspace.",
      },
      {
        title: "Review the next move",
        body: "Keep a person in the loop as work moves between activities.",
      },
    ],
    related: [
      { label: "Explore the platform", href: ROUTES.product },
      { label: "Compare plans", href: ROUTES.pricing },
    ],
  },
  marketplace: {
    path: ROUTES.agentMarketplace,
    name: "Agent Marketplace",
    eyebrow: "FLOWAGENT & AUTOMATION",
    headline: "The right next move starts with the tools already here.",
    lede: "Third-party expert hiring and marketplace agent installations are not available in V5. Explore FlowAgent and automation to coordinate work within your existing workspace.",
    scene: "coordination",
    chapter: "Explore what you can use today.",
    chapterBody:
      "A clear starting point, without an install button for a marketplace that is not available.",
    focus: [
      {
        title: "FlowAgent",
        body: "Explore the AI agent that coordinates objectives and workspace activities.",
        icon: "wand-magic-sparkles",
      },
      {
        title: "Custom automation",
        body: "Discuss workflows and skills designed around your business systems and permissions.",
        icon: "diagram-project",
      },
    ],
    journey: [
      {
        title: "Explore FlowAgent",
        body: "Learn how a business objective becomes coordinated work.",
      },
      {
        title: "Define your workflow",
        body: "Identify the systems, responsibilities and permissions involved.",
      },
      {
        title: "Choose your path",
        body: "Use the self-serve platform or speak with the custom automation team.",
      },
    ],
    related: [
      { label: "Explore FlowAgent", href: ROUTES.flowAgent },
      { label: "Explore automation", href: ROUTES.customAutomation },
    ],
  },
  phone: {
    path: ROUTES.callAgent,
    name: "Phone Agent",
    eyebrow: "A HUMAN FIRST IMPRESSION",
    headline: "A first hello that feels like you.",
    lede: "Configure your Phone Agent with your business instructions. Keep call context, conversation history and the next action connected to your workspace.",
    scene: "phone",
    chapter: "Every conversation deserves a clear next step.",
    chapterBody:
      "From the greeting to a handoff, define how your agent represents your business and how your team stays informed.",
    focus: [
      {
        title: "Your voice and instructions",
        body: "Set the greeting, tone, languages and business context your agent should use.",
        icon: "waveform",
      },
      {
        title: "Clear handoff rules",
        body: "Define when a conversation needs a person and which tools the agent may use.",
        icon: "user-shield",
      },
      {
        title: "Context after the call",
        body: "Review transcripts, summaries and follow-up information together.",
        icon: "file-lines",
      },
    ],
    journey: [
      {
        title: "Set your business instructions",
        body: "Choose the job, greeting, hours, tools and escalation rules.",
      },
      {
        title: "Explore the call experience",
        body: "Try the prepared demonstration. No real phone connection is made.",
      },
      {
        title: "Review what comes next",
        body: "Keep customer context and the next action visible in your workspace.",
      },
    ],
    related: [
      { label: "Explore FlowAgent", href: ROUTES.flowAgent },
      { label: "View pricing", href: ROUTES.pricing },
    ],
  },
  automation: {
    path: ROUTES.customAutomation,
    name: "Custom AI Automation",
    eyebrow: "BUILT AROUND YOUR OPERATION",
    headline: "Your business is unique. Your automation should be too.",
    lede: "Tell us how your business works and where your team loses time. We design custom FlowAgent skills and workflows one-to-one, around your systems, permissions and business rules.",
    scene: "coordination",
    chapter: "Work with people who learn your business.",
    chapterBody:
      "A focused engagement with GCS Tech, the technology team behind FlowSmartly. Custom projects are scoped to the work you need, with pricing quoted per project.",
    focus: [
      {
        title: "One-to-one collaboration",
        body: "Real conversations with people who learn how your business runs.",
        icon: "users",
      },
      {
        title: "Connected to your systems",
        body: "Determine the integrations, data and permissions the work actually needs.",
        icon: "plug",
      },
      {
        title: "Scoped to your organization",
        body: "Skills and workflows follow your environment and business rules.",
        icon: "shield-halved",
      },
    ],
    journey: [
      {
        title: "Understand the operation",
        body: "Review repeated tasks, responsibilities and the systems you already use.",
      },
      {
        title: "Design the workflow",
        body: "Agree the boundaries, permissions and implementation needs together.",
      },
      {
        title: "Build and verify",
        body: "Implement the custom skills and adjust them with your team.",
      },
    ],
    related: [
      { label: "Prefer self-serve?", href: ROUTES.pricing },
      { label: "Explore FlowAgent", href: ROUTES.flowAgent },
    ],
  },
  domains: {
    path: ROUTES.domains,
    name: "Domains",
    eyebrow: "A NAME THAT BELONGS TO YOU",
    headline: "Your business deserves its own address.",
    lede: "Explore a name, choose the extensions that fit, and see the published reference prices before your account journey. Privacy, HTTPS and DNS are part of the existing domain offering.",
    scene: "domain",
    chapter: "One address. More connected possibilities.",
    chapterBody:
      "Connect your name to a website, a store and business communication. Keep registration and renewal details visible as you decide.",
    focus: [
      {
        title: "Find your name",
        body: "Use the name and extension picker below. It does not claim registrar availability.",
        icon: "magnifying-glass",
      },
      {
        title: "Keep the details together",
        body: "Manage registration, privacy, HTTPS and DNS from the same platform.",
        icon: "shield-halved",
      },
      {
        title: "Bring an existing domain",
        body: "Explore the transfer path or talk to the team before moving your name.",
        icon: "arrows-rotate",
      },
    ],
    journey: [
      {
        title: "Choose the name and extensions",
        body: "Compare the choices that match your brand and business.",
      },
      {
        title: "Review registration and renewal",
        body: "Use the published reference table and confirm final terms in your account.",
      },
      {
        title: "Connect the business",
        body: "Bring the domain into your website or commerce workflow.",
      },
    ],
    related: [
      { label: "Explore Website Builder", href: ROUTES.websiteBuilder },
      { label: "Explore FlowShop", href: ROUTES.flowshop },
    ],
  },
  shop: {
    path: ROUTES.flowshop,
    name: "FlowShop",
    eyebrow: "COMMERCE, PART OF YOUR BUSINESS",
    headline: "A beautiful storefront. A more connected business.",
    lede: "Bring products, collections, checkout and customer context together. Shape a storefront around your brand and keep the work behind each order in view.",
    scene: "shop",
    chapter: "The storefront is only the beginning.",
    chapterBody:
      "A connected commerce experience brings the catalog, buying journey and operational detail into the same conversation.",
    focus: [
      {
        title: "Build your brand experience",
        body: "Choose your visual direction and edit the blocks, pages, colors and typography.",
        icon: "palette",
      },
      {
        title: "Give every product a story",
        body: "Work with product titles, descriptions, images, variants and structured attributes.",
        icon: "box-open",
      },
      {
        title: "Keep orders in context",
        body: "Bring checkout, fulfillment, customers and connected business activity together.",
        icon: "bag-shopping",
      },
    ],
    journey: [
      {
        title: "Bring your catalog",
        body: "Start fresh, import a spreadsheet or explore the existing Shopify catalog path.",
      },
      {
        title: "Shape your storefront",
        body: "Organize products and collections, then refine the brand presentation.",
      },
      {
        title: "Review before going live",
        body: "Check the customer experience and the business details behind it.",
      },
    ],
    related: [
      { label: "Explore domains", href: ROUTES.domains },
      { label: "Explore Website Builder", href: ROUTES.websiteBuilder },
    ],
  },
  local: {
    path: ROUTES.listsmartly,
    name: "ListSmartly",
    eyebrow: "YOUR BUSINESS, CLEARLY REPRESENTED",
    headline: "A consistent presence. Wherever people find you.",
    lede: "Bring business profiles, location information, reviews and local pages into one view. Keep the information customers discover connected to the business you actually run.",
    scene: "local",
    chapter: "One clear business story across locations.",
    chapterBody:
      "Accuracy, review context and local presence work together. Explore the recorded information behind the public presentation.",
    focus: [
      {
        title: "Keep the profile accurate",
        body: "Work with names, addresses, contact details, hours, services and location information.",
        icon: "location-dot",
      },
      {
        title: "Make reviews part of the picture",
        body: "Bring review context and response work into your business workflow.",
        icon: "star",
      },
      {
        title: "Give each location a voice",
        body: "Connect local pages, services and useful answers to the business profile.",
        icon: "map-location-dot",
      },
    ],
    journey: [
      {
        title: "Bring the business profile together",
        body: "Review the information that represents each location.",
      },
      {
        title: "Find the details that need attention",
        body: "Inspect inconsistencies, review context and local content.",
      },
      {
        title: "Keep the next steps visible",
        body: "Coordinate improvements with a clear record of the work.",
      },
    ],
    related: [
      { label: "Explore Website Builder", href: ROUTES.websiteBuilder },
      { label: "Explore customer workflows", href: ROUTES.solutions },
    ],
  },
  video: {
    path: ROUTES.videoStudio,
    name: "Video Studio",
    eyebrow: "YOUR NEXT CREATIVE DIRECTION",
    headline: "Give your next story a cinematic beginning.",
    lede: "Explore prepared product, campaign, social and voiceover directions. Bring your brief, compare references and choose the account or conversation path that fits your next project.",
    scene: "video",
    chapter: "One brief. Different ways to tell the story.",
    chapterBody:
      "Switch between prepared visual and voice directions. This public preview does not run video generation, choose a production provider or consume credits.",
    focus: [
      {
        title: "Start with the message",
        body: "Bring the product, audience and story you want to communicate.",
        icon: "file-lines",
      },
      {
        title: "Explore the visual language",
        body: "Compare prepared cinematic, social and narration references.",
        icon: "film",
      },
      {
        title: "Plan the next step",
        body: "Create an account or discuss the video workflow you need with the team.",
        icon: "comments",
      },
    ],
    journey: [
      {
        title: "Bring the brief",
        body: "Keep your product, audience and message in one place.",
      },
      {
        title: "Shape the story",
        body: "Compare the prepared references. Your selection stays on this page.",
      },
      {
        title: "Choose where to work next",
        body: "Explore FlowSmartly in an account or request a conversation.",
      },
    ],
    related: [
      { label: "Explore Creative Studio", href: ROUTES.aiStudio },
      { label: "Explore FlowAgent", href: ROUTES.flowAgent },
    ],
  },
  website: {
    path: ROUTES.websiteBuilder,
    name: "Website Builder",
    eyebrow: "YOUR BUSINESS, BEAUTIFULLY ONLINE",
    headline: "Your next website starts with your business story.",
    lede: "Describe what you do, shape an on-brand site and keep pages, forms and the rest of your business connected. Explore the prepared builder scene and choose your next step.",
    scene: "website",
    chapter: "From a clear idea to a coherent website.",
    chapterBody:
      "Copy, page structure, brand presentation and connected forms all belong to the same creation process.",
    focus: [
      {
        title: "Start with your business",
        body: "Bring the audience, services, location and tone that make the website yours.",
        icon: "comment-dots",
      },
      {
        title: "Refine the whole experience",
        body: "Work with the pages, sections, typography, images and calls to action.",
        icon: "window-maximize",
      },
      {
        title: "Connect what comes after",
        body: "Keep forms, business context, domain and customer activity together.",
        icon: "plug",
      },
    ],
    journey: [
      {
        title: "Describe the business",
        body: "Give the builder a useful starting point in your own words.",
      },
      {
        title: "Shape the pages",
        body: "Refine the copy, layout, imagery and brand details.",
      },
      {
        title: "Review the complete experience",
        body: "Check the site across devices and connect the next steps.",
      },
    ],
    related: [
      { label: "Explore domains", href: ROUTES.domains },
      { label: "Explore FlowShop", href: ROUTES.flowshop },
    ],
  },
};

export function SolutionPageExperience({
  page,
  content = {},
}: {
  page: SolutionPageId;
  content?: SolutionPageContent;
}) {
  const c = PAGES[page];
  return (
    <PublicPageExperience pathname={c.path}>
      {({ ask, overlay }) => (
        <PageShell
          presentation="premium"
          title={c.name}
          description={c.lede}
          cta={false}
          noIndex={page === "marketplace"}
          onAskFlowAgent={ask}
          overlay={overlay}
          jsonLd={[
            breadcrumbJsonLd([
              { name: "Home", path: ROUTES.home },
              { name: "Solutions", path: ROUTES.solutions },
              ...(page === "solutions" ? [] : [{ name: c.name, path: c.path }]),
            ]),
            ...(content.faq?.length ? [faqJsonLd([...content.faq])] : []),
          ]}
        >
          <SolutionContent page={page} content={content} />
        </PageShell>
      )}
    </PublicPageExperience>
  );
}
function SolutionContent({
  page,
  content,
}: {
  page: SolutionPageId;
  content: SolutionPageContent;
}) {
  const t = useTokens(),
    l = useLayout(),
    type = useTypeScale(),
    p = premiumTokens(t),
    router = useRouter();
  const c = PAGES[page];
  const [selected, setSelected] = useState(0);
  const [business, setBusiness] = useState(content.businesses?.[0]?.key ?? "");
  const [studio, setStudio] = useState("film");
  const [reference, setReference] = useState(0);
  const [faq, setFaq] = useState<number | null>(0);
  const paused = usePublicMotionPaused();
  const features = content.features?.length ? content.features : c.focus;
  const steps = content.steps?.length
    ? content.steps
    : content.workflow?.length
      ? content.workflow
      : c.journey;
  const selectedFeature = features[selected] ?? features[0];
  const scenarios = content.scenarios?.filter((s) => s.key === business) ?? [];
  const stack = l.isStacked;
  const split: ViewStyle = {
    flexDirection: stack ? "column" : "row",
    alignItems: stack ? "stretch" : "center",
    gap: l.isPhone ? 28 : 52,
  };
  const column: ViewStyle = stack
    ? { width: "100%", minWidth: 0, gap: 18 }
    : { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0, gap: 20 };
  const panel: ViewStyle = {
    borderWidth: 1,
    borderColor: p.line,
    borderRadius: l.isPhone ? 20 : 28,
    backgroundColor: hexToRgba(t.surfaceRaised, 0.76),
    padding: l.isPhone ? 20 : 30,
    gap: 18,
    boxShadow: `0 18px 50px ${p.shadow}`,
  };
  const label = {
    fontFamily: FONT_SANS,
    fontSize: 12,
    lineHeight: 18,
    letterSpacing: 1.4,
    fontWeight: "700" as const,
    color: p.signalInk.electric,
  };
  const title = {
    ...type.display,
    fontSize: l.isPhone ? 40 : l.isTablet ? 48 : 64,
    lineHeight: l.isPhone ? 44 : l.isTablet ? 53 : 69,
    letterSpacing: l.isPhone ? -1.5 : -2.5,
  };
  const navigate = (href: string) => router.push(href as never);
  const callToAction =
    page === "automation"
      ? () => navigate(contactHref("sales"))
      : () => goToRegister();
  const heroScene = () =>
    c.scene === "phone" ? (
      <PublicPhonePreview />
    ) : c.scene === "shop" ? (
      <CommerceProductScene active="FlowShop" />
    ) : c.scene === "website" ? (
      <CommerceProductScene active="Websites & SEO" />
    ) : c.scene === "local" ? (
      <CommerceProductScene active="ListSmartly" />
    ) : c.scene === "video" ? (
      <CreativeProductPreview
        kind={studio}
        art={
          studio === "film"
            ? "film-gateway"
            : studio === "voice"
              ? "creative-bloom"
              : "video-velocity"
        }
        paused={paused}
      />
    ) : c.scene === "domain" ? (
      <DomainIdentity />
    ) : (
      <OrchestrationProductScene />
    );
  return (
    <>
      <OpenSection art="none">
        <View
          testID={`solution-content-${page}`}
          style={{ paddingTop: l.isPhone ? 10 : 30, gap: 24 }}
        >
          <View style={split}>
            <Reveal style={column} distance={18}>
              <SectionLabel>{c.eyebrow}</SectionLabel>
              <Heading level={1} style={title}>
                {c.headline}
              </Heading>
              <Text
                style={[
                  type.body,
                  {
                    fontSize: l.isPhone ? 18 : 19,
                    lineHeight: l.isPhone ? 29 : 31,
                    maxWidth: 650,
                  },
                ]}
              >
                {c.lede}
              </Text>
              <ButtonRow>
                <PrimaryButton
                  label={
                    page === "automation"
                      ? "Discuss your workflow"
                      : "Create account"
                  }
                  full={l.isPhone}
                  size="lg"
                  onPress={callToAction}
                />
                <SecondaryButton
                  label={
                    page === "automation" ? "Explore self-serve" : "Talk to us"
                  }
                  full={l.isPhone}
                  size="lg"
                  onPress={() =>
                    navigate(
                      page === "automation"
                        ? ROUTES.pricing
                        : contactHref("demo"),
                    )
                  }
                />
              </ButtonRow>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
                {c.focus.map((point, i) => (
                  <View
                    key={point.title}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 7,
                      paddingVertical: 7,
                    }}
                  >
                    <FontAwesome6
                      name="check"
                      size={13}
                      color={
                        [
                          p.signals.turquoise,
                          p.signals.lavender,
                          p.signals.champagne,
                        ][i % 3]
                      }
                      aria-hidden
                    />
                    <Text style={[type.caption, { color: t.textMuted }]}>
                      {point.title}
                    </Text>
                  </View>
                ))}
              </View>
              {page === "marketplace" ? (
                <View style={[panel, { padding: 18 }]}>
                  <Text
                    style={[type.bodySm, { fontWeight: "700", color: t.text }]}
                  >
                    Marketplace installations are unavailable in V5.
                  </Text>
                  <Text style={type.bodySm}>
                    The links below open supported FlowAgent and automation
                    information.
                  </Text>
                </View>
              ) : null}
            </Reveal>
            <Reveal style={column} distance={18} delay={90}>
              <View style={{ width: "100%", minWidth: 0, gap: 14 }}>
                {page === "video" ? (
                  <View
                    style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}
                  >
                    {["film", "video", "voice"].map((kind) => (
                      <SatinControl
                        key={kind}
                        variant="chip"
                        selected={studio === kind}
                        tone={
                          kind === "film"
                            ? "lavender"
                            : kind === "voice"
                              ? "champagne"
                              : "electric"
                        }
                        accessibilityRole="button"
                        accessibilityLabel={`Preview ${kind} direction`}
                        onPress={() => setStudio(kind)}
                        style={{
                          paddingHorizontal: 15,
                          paddingVertical: 12,
                          minHeight: 44,
                        }}
                      >
                        <Text
                          style={[
                            type.caption,
                            { color: t.text, fontWeight: "600" },
                          ]}
                        >
                          {kind === "film"
                            ? "Cinematic"
                            : kind === "video"
                              ? "Campaign"
                              : "Voiceover"}
                        </Text>
                      </SatinControl>
                    ))}
                  </View>
                ) : null}
                {heroScene()}
                <Text
                  style={[
                    type.caption,
                    { textAlign: "center", color: t.textMuted },
                  ]}
                >
                  Illustrative product preview · No workflow, publication or
                  credit use.
                </Text>
              </View>
            </Reveal>
          </View>
          {page === "domains" && content.domainSearch ? (
            <View
              style={{
                width: "100%",
                maxWidth: 1100,
                alignSelf: "center",
                paddingTop: 12,
              }}
            >
              {content.domainSearch}
            </View>
          ) : null}
        </View>
      </OpenSection>

      {content.previews?.length ? (
        <OpenSection art="none">
          <View style={{ gap: 24 }}>
            <SectionLabel>CREATIVE REFERENCES</SectionLabel>
            <Heading level={2} style={type.h2}>
              Four starting points. Your direction.
            </Heading>
            <Text style={type.body}>
              Choose a prepared reference to compare the visual direction. This
              selection stays on this page and does not generate a video.
            </Text>
            <View style={split}>
              <View style={[column, { gap: 10 }]}>
                {content.previews.map((preview, i) => (
                  <SatinControl
                    key={preview.key}
                    variant="navigation"
                    tone={
                      i === 0
                        ? "champagne"
                        : i === 1
                          ? "electric"
                          : i === 2
                            ? "coral"
                            : "lavender"
                    }
                    selected={reference === i}
                    accessibilityRole="button"
                    accessibilityLabel={preview.label}
                    onPress={() => setReference(i)}
                    style={{ minHeight: 70, padding: 16, gap: 6 }}
                  >
                    <Text style={[type.h3, { color: t.text }]}>
                      {preview.label}
                    </Text>
                    <Text style={type.bodySm}>{preview.note}</Text>
                  </SatinControl>
                ))}
              </View>
              <View style={[column, { gap: 14 }]}>
                <Media
                  name={content.previews[reference].media}
                  alt={content.previews[reference].alt}
                  style={{ width: "100%", aspectRatio: 1.55, borderRadius: 24 }}
                />
                <Text style={type.caption}>
                  Prepared visual reference · No provider request or credit use
                </Text>
              </View>
            </View>
          </View>
        </OpenSection>
      ) : null}
      {content.links?.length ? (
        <OpenSection art="none">
          <View style={{ gap: 20 }}>
            <SectionLabel>EXPLORE YOUR STARTING POINT</SectionLabel>
            <Heading level={2} style={type.h2}>
              Follow the work that matters.
            </Heading>
            {content.links.map((link) => (
              <View
                key={link.href}
                style={{
                  paddingVertical: 20,
                  borderBottomWidth: 1,
                  borderBottomColor: p.line,
                  flexDirection: l.isPhone ? "column" : "row",
                  justifyContent: "space-between",
                  gap: 14,
                }}
              >
                <View style={{ flexShrink: 1, gap: 6 }}>
                  <Text style={type.h3}>{link.label}</Text>
                  {link.note ? (
                    <Text style={type.bodySm}>{link.note}</Text>
                  ) : null}
                </View>
                <SecondaryButton
                  label={`Explore ${link.label}`}
                  onPress={() => navigate(link.href)}
                  full={l.isPhone}
                />
              </View>
            ))}
          </View>
        </OpenSection>
      ) : null}

      <Band
        tone={
          page === "shop" ? "orange" : page === "local" ? "green" : "violet"
        }
        art="none"
      >
        <View style={{ gap: 32 }}>
          <View style={{ maxWidth: 850, gap: 16 }}>
            <SectionLabel>
              {page === "solutions"
                ? "FIND YOUR WORKFLOW"
                : "DESIGNED AROUND THE WORK"}
            </SectionLabel>
            <Heading
              level={2}
              style={[
                type.h2,
                {
                  fontSize: l.isPhone ? 32 : 45,
                  lineHeight: l.isPhone ? 38 : 52,
                  letterSpacing: -1.3,
                },
              ]}
            >
              {c.chapter}
            </Heading>
            <Text style={[type.body, { maxWidth: 760 }]}>{c.chapterBody}</Text>
          </View>
          {page === "solutions" && content.businesses ? (
            <>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 10, paddingVertical: 8 }}
              >
                {content.businesses.map((b) => (
                  <SatinControl
                    key={b.key}
                    variant="chip"
                    tone="electric"
                    selected={business === b.key}
                    accessibilityRole="button"
                    accessibilityLabel={b.label}
                    onPress={() => setBusiness(b.key)}
                    style={{
                      paddingHorizontal: 18,
                      paddingVertical: 14,
                      minHeight: 48,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 9,
                    }}
                  >
                    <FontAwesome6
                      name={b.icon as never}
                      size={16}
                      color={p.signalInk.electric}
                      aria-hidden
                    />
                    <Text
                      style={[
                        type.bodySm,
                        { fontWeight: "600", color: t.text },
                      ]}
                    >
                      {b.label}
                    </Text>
                  </SatinControl>
                ))}
              </ScrollView>
              {scenarios.map((sc) => (
                <View key={sc.key} style={split}>
                  <View style={column}>
                    <Text style={label}>{sc.eyebrow}</Text>
                    <Heading level={3} style={type.h2}>
                      {sc.heading}
                    </Heading>
                    <Text style={type.body}>{sc.body}</Text>
                    {sc.bullets.map((line) => (
                      <Text key={line} style={[type.bodySm, { color: t.text }]}>
                        • {line}
                      </Text>
                    ))}
                  </View>
                  <View style={[column, panel]}>
                    <Text style={label}>SAMPLE WORKSPACE</Text>
                    <Heading level={3} style={type.h3}>
                      {sc.mockTitle}
                    </Heading>
                    {sc.mockRows.map((row) => (
                      <View
                        key={row.label}
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 16,
                          paddingVertical: 13,
                          borderBottomWidth: 1,
                          borderBottomColor: p.line,
                        }}
                      >
                        <View
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            gap: 12,
                            flexShrink: 1,
                          }}
                        >
                          <FontAwesome6
                            name={row.icon as never}
                            size={17}
                            color={p.signalInk.turquoise}
                            aria-hidden
                          />
                          <Text
                            style={[
                              type.bodySm,
                              { color: t.text, flexShrink: 1 },
                            ]}
                          >
                            {row.label}
                          </Text>
                        </View>
                        <Text
                          style={[type.h3, { color: p.signalInk.lavender }]}
                        >
                          {row.value}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </>
          ) : (
            <View style={split}>
              <View style={[column, { gap: 0 }]}>
                {features.map((point, i) => (
                  <SatinControl
                    key={`${point.title}-${i}`}
                    variant="navigation"
                    tone={
                      i % 3 === 0
                        ? "electric"
                        : i % 3 === 1
                          ? "lavender"
                          : "champagne"
                    }
                    selected={selected === i}
                    onPress={() => setSelected(i)}
                    accessibilityRole="button"
                    accessibilityLabel={point.title}
                    style={{
                      padding: l.isPhone ? 18 : 22,
                      marginBottom: 10,
                      minHeight: 76,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 16,
                    }}
                  >
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <FontAwesome6
                        name={(point.icon ?? "layer-group") as never}
                        size={22}
                        color={
                          [
                            p.signalInk.electric,
                            p.signalInk.lavender,
                            p.signalInk.champagne,
                          ][i % 3]
                        }
                        aria-hidden
                      />
                    </View>
                    <View
                      style={{
                        flexGrow: 1,
                        flexShrink: 1,
                        minWidth: 0,
                        gap: 6,
                      }}
                    >
                      <Text style={[type.h3, { fontSize: 20, lineHeight: 27 }]}>
                        {point.title}
                      </Text>
                      <Text style={type.bodySm}>{point.body}</Text>
                    </View>
                    <FontAwesome6
                      name="chevron-right"
                      size={12}
                      color={t.textMuted}
                      aria-hidden
                    />
                  </SatinControl>
                ))}
              </View>
              <View style={column}>
                <View style={[panel, { padding: 0, overflow: "hidden" }]}>
                  <ResponsiveArt
                    name={
                      page === "phone"
                        ? "flowagent-orbit"
                        : page === "shop" ||
                            page === "domains" ||
                            page === "website"
                          ? "commerce-glass"
                          : page === "video"
                            ? "film-gateway"
                            : page === "local"
                              ? "automation-orbit"
                              : "automation-orbit"
                    }
                    alt=""
                    style={{ width: "100%", height: l.isPhone ? 230 : 320 }}
                  />
                  <View style={{ padding: l.isPhone ? 22 : 30, gap: 12 }}>
                    <Text style={label}>FOCUS ON WHAT MATTERS</Text>
                    <Heading level={3} style={type.h2}>
                      {selectedFeature.title}
                    </Heading>
                    <Text style={type.body}>{selectedFeature.body}</Text>
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 10,
                        paddingTop: 8,
                      }}
                    >
                      <FontAwesome6
                        name="circle-check"
                        size={17}
                        color={p.signalInk.turquoise}
                        aria-hidden
                      />
                      <Text style={type.caption}>
                        Your business context. Your next decision.
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>
          )}
        </View>
      </Band>

      <OpenSection art="none">
        <View style={{ gap: 34 }}>
          <View style={{ maxWidth: 800, gap: 14 }}>
            <SectionLabel>
              {page === "automation"
                ? "A ONE-TO-ONE ENGAGEMENT"
                : "FROM IDEA TO NEXT STEP"}
            </SectionLabel>
            <Heading
              level={2}
              style={[
                type.h2,
                {
                  fontSize: l.isPhone ? 32 : 43,
                  lineHeight: l.isPhone ? 39 : 51,
                  letterSpacing: -1.2,
                },
              ]}
            >
              {page === "automation"
                ? "Designed with you. Verified with your team."
                : "A clear path through the work."}
            </Heading>
          </View>
          <View
            style={{
              flexDirection: stack ? "column" : "row",
              gap: stack ? 24 : 32,
            }}
          >
            {steps.map((step, i) => (
              <Reveal
                key={step.title}
                distance={14}
                delay={i * 50}
                style={{
                  flexGrow: stack ? 0 : 1,
                  flexShrink: stack ? 0 : 1,
                  flexBasis: stack ? "auto" : 0,
                  minWidth: 0,
                  gap: 18,
                  paddingLeft: stack ? 24 : 0,
                  borderLeftWidth: stack ? 2 : 0,
                  borderTopWidth: stack ? 0 : 2,
                  borderColor: [
                    p.signals.electric,
                    p.signals.lavender,
                    p.signals.turquoise,
                    p.signals.champagne,
                  ][i % 4],
                  paddingTop: stack ? 0 : 24,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <Text
                    style={[
                      type.h2,
                      {
                        color: [
                          p.signalInk.electric,
                          p.signalInk.lavender,
                          p.signalInk.turquoise,
                          p.signalInk.champagne,
                        ][i % 4],
                      },
                    ]}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </Text>
                  {step.icon ? (
                    <FontAwesome6
                      name={step.icon as never}
                      size={19}
                      color={t.textMuted}
                      aria-hidden
                    />
                  ) : null}
                </View>
                <Heading level={3} style={type.h3}>
                  {step.title}
                </Heading>
                <Text style={type.bodySm}>{step.body}</Text>
              </Reveal>
            ))}
          </View>
        </View>
      </OpenSection>

      {content.prices?.length ? (
        <Band tone="surface" art="none">
          <View style={{ gap: 24 }}>
            <SectionLabel>REFERENCE PRICING</SectionLabel>
            <Heading level={2} style={type.h2}>
              See registration and renewal together.
            </Heading>
            <Text style={type.body}>
              The existing page’s illustrative price table. Final availability
              and terms are confirmed through the account path, not by this
              preview.
            </Text>
            <View
              testID="domain-reference-prices"
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 16,
                alignItems: "stretch",
              }}
            >
              {content.prices.map((row, i) => {
                const tint = [
                  p.signals.electric,
                  p.signals.turquoise,
                  p.signals.lavender,
                  p.signals.champagne,
                ][i % 4];
                const ink = [
                  p.signalInk.electric,
                  p.signalInk.turquoise,
                  p.signalInk.lavender,
                  p.signalInk.champagne,
                ][i % 4];
                return (
                  <View
                    key={row.key}
                    testID={`domain-price-${row.key}`}
                    style={{
                      width: l.isPhone ? "100%" : undefined,
                      flexBasis: l.isPhone ? "auto" : "47%",
                      flexGrow: l.isPhone ? 0 : 1,
                      flexShrink: 1,
                      minWidth: 0,
                      padding: l.isPhone ? 18 : 24,
                      borderRadius: 20,
                      borderWidth: 1,
                      borderColor: hexToRgba(tint, 0.25),
                      backgroundColor: hexToRgba(t.surfaceRaised, 0.87),
                      boxShadow: `0 10px 30px ${hexToRgba(tint, 0.07)}`,
                      gap: 18,
                      overflow: "hidden",
                    }}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 12,
                        minWidth: 0,
                      }}
                    >
                      <View
                        style={{
                          width: 42,
                          height: 42,
                          borderRadius: 13,
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor: hexToRgba(tint, 0.12),
                          borderWidth: 1,
                          borderColor: hexToRgba(tint, 0.16),
                        }}
                      >
                        <FontAwesome6
                          name="globe"
                          size={18}
                          color={ink}
                          aria-hidden
                        />
                      </View>
                      <Text
                        style={[
                          type.h3,
                          {
                            color: t.text,
                            fontSize: 30,
                            lineHeight: 36,
                            letterSpacing: -0.8,
                            flexShrink: 1,
                          },
                        ]}
                      >
                        {row.tld}
                      </Text>
                    </View>
                    <Text
                      style={[
                        type.bodySm,
                        { minHeight: l.isPhone ? undefined : 44 },
                      ]}
                    >
                      {row.note}
                    </Text>
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "stretch",
                        borderTopWidth: 1,
                        borderTopColor: p.line,
                        paddingTop: 18,
                        gap: 12,
                      }}
                    >
                      <View
                        testID={`domain-price-${row.key}-first-year`}
                        style={{
                          flexGrow: 1,
                          flexShrink: 1,
                          flexBasis: "48%",
                          minWidth: 0,
                          gap: 6,
                        }}
                      >
                        <Text
                          style={[
                            type.caption,
                            {
                              fontSize: 13,
                              lineHeight: 18,
                              color: t.textMuted,
                            },
                          ]}
                        >
                          First year
                        </Text>
                        <Text
                          style={[
                            type.h3,
                            {
                              fontSize: l.isPhone ? 23 : 28,
                              lineHeight: l.isPhone ? 30 : 34,
                              color: ink,
                              letterSpacing: -0.6,
                            },
                          ]}
                        >
                          {row.first}
                        </Text>
                      </View>
                      <View
                        testID={`domain-price-${row.key}-renewal`}
                        style={{
                          flexGrow: 1,
                          flexShrink: 1,
                          flexBasis: "48%",
                          minWidth: 0,
                          gap: 6,
                          borderLeftWidth: 1,
                          borderLeftColor: p.line,
                          paddingLeft: 14,
                        }}
                      >
                        <Text
                          style={[
                            type.caption,
                            {
                              fontSize: 13,
                              lineHeight: 18,
                              color: t.textMuted,
                            },
                          ]}
                        >
                          Renewal
                        </Text>
                        <Text
                          style={[
                            type.h3,
                            {
                              fontSize: l.isPhone ? 23 : 28,
                              lineHeight: l.isPhone ? 30 : 34,
                              color: t.text,
                              letterSpacing: -0.6,
                            },
                          ]}
                        >
                          {row.renew}
                        </Text>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        </Band>
      ) : null}
      {page === "phone" ? (
        <Band tone="brand" art="none">
          <View style={split}>
            <View style={column}>
              <SectionLabel>USAGE YOU CAN REVIEW</SectionLabel>
              <Heading level={2} style={type.h2}>
                Review the quote before the call starts.
              </Heading>
              <Text style={type.body}>
                Phone Agent usage is quoted in credits. Review the governed
                credit quote before starting a call, using your shared
                FlowSmartly credit balance.
              </Text>
            </View>
            <View style={[column, panel, { alignItems: "flex-start" }]}>
              <Text style={[type.h2, { color: p.signalInk.electric }]}>
                Quoted in credits
              </Text>
              <Text style={type.body}>
                Current plans and usage details stay on the pricing page.
              </Text>
              <SecondaryButton
                label="Review pricing"
                onPress={() => navigate(ROUTES.pricing)}
              />
            </View>
          </View>
        </Band>
      ) : null}

      {content.faq?.length ? (
        <OpenSection art="none">
          <View style={split}>
            <View style={column}>
              <SectionLabel>GOOD QUESTIONS</SectionLabel>
              <Heading level={2} style={type.h2}>
                The details behind the experience.
              </Heading>
              <Text style={type.body}>
                Explore the existing product information before choosing your
                next step.
              </Text>
            </View>
            <View style={[column, { gap: 0 }]}>
              {content.faq.map((item, i) => (
                <View
                  key={item.question}
                  style={{
                    borderBottomWidth: 1,
                    borderBottomColor: p.line,
                    paddingVertical: 9,
                  }}
                >
                  <SatinControl
                    variant="navigation"
                    tone="clear"
                    accessibilityRole="button"
                    accessibilityLabel={item.question}
                    aria-expanded={faq === i}
                    onPress={() => setFaq(faq === i ? null : i)}
                    style={{
                      minHeight: 56,
                      padding: 14,
                      flexDirection: "row",
                      justifyContent: "space-between",
                      gap: 18,
                      alignItems: "center",
                    }}
                  >
                    <Text
                      style={[
                        type.bodySm,
                        { fontWeight: "600", color: t.text, flexShrink: 1 },
                      ]}
                    >
                      {item.question}
                    </Text>
                    <FontAwesome6
                      name={faq === i ? "minus" : "plus"}
                      size={13}
                      color={t.textMuted}
                      aria-hidden
                    />
                  </SatinControl>
                  <View
                    style={{
                      display: faq === i ? "flex" : "none",
                      paddingHorizontal: 14,
                      paddingTop: 12,
                      paddingBottom: 20,
                    }}
                  >
                    <Text style={type.bodySm}>{item.answer}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </OpenSection>
      ) : null}

      <Band tone="violet" art="none">
        <View style={{ gap: 24 }}>
          <SectionLabel>
            {page === "marketplace" ? "SUPPORTED PATHS" : "YOUR NEXT CHAPTER"}
          </SectionLabel>
          <Heading level={2} style={[type.h2, { maxWidth: 760 }]}>
            {page === "automation"
              ? "Let’s understand your workflow."
              : "Bring your next move into FlowSmartly."}
          </Heading>
          <Text style={[type.body, { maxWidth: 760 }]}>
            {page === "automation"
              ? "Start with a conversation about your operation. We scope the workflow, systems and implementation needs together."
              : "Explore the connected capabilities, compare the current plans or create your account to continue."}
          </Text>
          <ButtonRow>
            <PrimaryButton
              label={
                page === "automation"
                  ? "Discuss your workflow"
                  : "Create account"
              }
              onPress={callToAction}
              full={l.isPhone}
            />
            {c.related.map((link) => (
              <SecondaryButton
                key={link.href}
                label={link.label}
                onPress={() => navigate(link.href)}
                full={l.isPhone}
              />
            ))}
          </ButtonRow>
        </View>
      </Band>
    </>
  );
}
function DomainIdentity() {
  const t = useTokens(),
    l = useLayout(),
    type = useTypeScale(),
    p = premiumTokens(t);
  return (
    <View style={{ width: "100%", gap: 16 }}>
      <View
        style={{
          position: "relative",
          overflow: "hidden",
          borderRadius: 28,
          borderWidth: 1,
          borderColor: p.line,
          backgroundColor: hexToRgba(t.surface, 0.5),
          padding: l.isPhone ? 18 : 26,
        }}
      >
        <ResponsiveArt
          name="commerce-glass"
          alt=""
          style={{ width: "100%", height: l.isPhone ? 220 : 300 }}
        />
        <View
          style={{
            marginTop: 0,
            padding: 20,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: p.line,
            backgroundColor: hexToRgba(t.surfaceRaised, 0.92),
            gap: 12,
          }}
        >
          <Text
            style={{
              ...type.caption,
              color: p.signalInk.electric,
              fontWeight: "700",
            }}
          >
            YOUR ADDRESS · YOUR BUSINESS
          </Text>
          <Text style={[type.h2, { letterSpacing: -1 }]}>
            yourbusiness.online
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {["Domain", "Website", "Commerce"].map((label, i) => (
              <View
                key={label}
                style={{
                  borderRadius: 9,
                  paddingVertical: 8,
                  paddingHorizontal: 11,
                  backgroundColor: hexToRgba(
                    [
                      p.signals.electric,
                      p.signals.lavender,
                      p.signals.champagne,
                    ][i],
                    0.12,
                  ),
                }}
              >
                <Text style={type.caption}>{label}</Text>
              </View>
            ))}
          </View>
          <Text style={type.caption}>
            Illustrative address · Not an availability result
          </Text>
        </View>
      </View>
    </View>
  );
}
