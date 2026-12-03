import {
  PUBLIC_BILLING_PLANS,
  PUBLIC_ANNUAL_SUMMARY,
} from "@/content/public-billing-plans";
import FontAwesome6 from "@/components/public/font-awesome";
import { LinearGradient } from "expo-linear-gradient";
import { Link, useRouter } from "expo-router";
import { Fragment, useMemo, useRef, useState } from "react";
import {
  Linking,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ViewStyle,
} from "react-native";
import { useAnimatedStyle } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { ArrowLink } from "@/components/public/connectors";
import { ConsentFooterLink } from "@/components/public/consent";
import { BrandLogo } from "./brand-logo";
import { ImageAsset, ResponsiveArt } from "@/components/public/media";
import {
  FOOTER_GROUPS,
  LEGAL_LINKS,
  ROUTES,
  type NavGroup,
  type NavLink,
} from "@/components/public/nav";
import {
  Animated,
  Reveal,
  Stagger,
  useGrowIn,
  useSceneVisible,
} from "@/components/public/motion";
import {
  FONT_SANS,
  SatinControl,
  satinControlData,
  Heading,
  PrimaryButton,
  SecondaryButton,
  SectionLabel,
  Band,
  buildTypeScale,
  useOpenSection,
  useTypeScale,
} from "@/components/public/ui";
import { contactHref, goToRegister } from "@/lib/destinations";
import {
  premiumTokens,
  accentText,
  brandColor,
  elevation,
  hexToRgba,
  softFill,
  type ThemeTokens,
} from "@/theme/tokens";
import { BP, useLayout, type Layout } from "@/theme/use-responsive";
import { useTokens } from "@/theme/v5-theme-provider";

type Plan = {
  name: string;
  price: string;
  credits: string;
  features: string[];
  featured?: boolean;
};

export type V5PublicFooterProps = {
  showProof?: boolean;
  showIntegrations?: boolean;
  showPricing?: boolean;
  showCta?: boolean;
  onStartFree?: () => void;
  onBookDemo?: () => void;
};

const integrations = [
  ["instagram", "Instagram", "#e1306c"],
  ["facebook-f", "Facebook", "#1877f2"],
  ["tiktok", "TikTok", "#111111"],
  ["linkedin-in", "LinkedIn", "#0a66c2"],
  ["youtube", "YouTube", "#ff0000"],
  ["google", "Google", "#4285f4"],
  ["whatsapp", "WhatsApp", "#16b857"],
  ["envelope", "Email", "#0878f9"],
  ["comment-dots", "SMS", "#12b858"],
  ["stripe", "Stripe", "#635bff"],
  ["shopify", "Shopify", "#72a942"],
  ["wordpress", "WordPress", "#21759b"],
] as const;

/**
 * The social profiles we actually publish — the same list the Organization
 * JSON-LD claims as `sameAs`. The integration shelf above is a list of channels
 * the product connects to, not places FlowSmartly posts, so it is not reused
 * here: a tile that opens nothing is worse than one fewer tile.
 */
const socialProfiles = [
  [
    "instagram",
    "FlowSmartly on Instagram",
    "#e1306c",
    "https://www.instagram.com/flowsmartly",
  ],
  [
    "linkedin-in",
    "FlowSmartly on LinkedIn",
    "#0a66c2",
    "https://www.linkedin.com/company/flowsmartly",
  ],
  [
    "youtube",
    "FlowSmartly on YouTube",
    "#ff0000",
    "https://www.youtube.com/@flowsmartly",
  ],
] as const;

const workflows = [
  [
    "bullhorn",
    "Prepare campaigns",
    "Draft and preview email or SMS, then review the audience.",
  ],
  [
    "calendar-days",
    "Schedule content",
    "Plan posts and manage publication from the content calendar.",
  ],
  [
    "phone",
    "Handle calls",
    "Configure your Call Agent and review call summaries.",
  ],
  [
    "circle-check",
    "Review approvals",
    "See which actions need a decision and approve them from your workspace.",
  ],
] as const;

const comparisons = [
  ["envelope", "Send an update", "Preview a campaign and check eligibility"],
  ["phone", "Follow up on a call", "Review the call summary"],
  ["circle-check", "Approve a change", "Review the proposed action"],
] as const;

const plans: Plan[] = PUBLIC_BILLING_PLANS.map((plan) => ({
  name: plan.name,
  price: plan.price === 0 ? "Free" : `$${plan.price}`,
  credits: plan.credits,
  features: [...plan.features],
  ...(plan.featured === undefined ? {} : { featured: plan.featured }),
}));

/**
 * The FlowSmartly signature swoosh on the growth CTA. Brand colours, so they
 * are deliberately theme-invariant — like the logo, the mark should read the
 * same in light, grey and dark.
 */
const SIGNATURE = { wedge: "#ff9700", arc: "#ffc21a" } as const;

/** One themed stylesheet for the whole footer stack. */
function useFooterStyles() {
  const t = useTokens();
  const l = useLayout();
  return useMemo(() => createStyles(t, l), [t, l]);
}

/**
 * A brand glyph on an explicit tile. Official logo colours only stay correct on
 * a surface we control, and near-black marks (TikTok) are swapped for the
 * foreground colour on dark themes.
 *
 * Without an `onPress` it renders as a plain View: the integration shelf's
 * tiles are illustration, and a tile that looks tappable but does nothing is
 * worse than one that plainly does not.
 */
function BrandTile({
  icon,
  color,
  size,
  label,
  onPress,
}: {
  icon: string;
  color: string;
  size: number;
  label: string;
  onPress?: () => void;
}) {
  const t = useTokens();
  const styles = useFooterStyles();
  const glyph = (
    <FontAwesome6
      name={icon as never}
      size={Math.round(size * 0.42)}
      color={brandColor(color, t)}
      aria-hidden={true}
    />
  );

  if (!onPress) {
    return (
      <View
        accessibilityRole="image"
        accessibilityLabel={label}
        style={[styles.brandTile, { width: size, height: size }]}
      >
        {glyph}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.brandTile,
        { width: size, height: size, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      {glyph}
    </Pressable>
  );
}

/* ------------------------------------------------------------------ */
/* example workflows                                              */
/* ------------------------------------------------------------------ */

export function OutcomesProof() {
  const t = useTokens();
  const l = useLayout();
  const type = useTypeScale();
  const open = useOpenSection();
  const styles = useFooterStyles();
  const router = useRouter();

  // Keep the task and workflow text readable on narrow screens.
  const showArrow = !l.isPhone;

  return (
    <View style={[open, styles.outcomesSection]}>
      <Reveal style={styles.outcomeHeading}>
        <Heading level={2} style={[type.display, styles.outcomesHeadingText]}>
          Run marketing and operations in one workspace
        </Heading>
      </Reveal>

      <View style={styles.metricGrid}>
        <Stagger step={90} style={styles.metricCard}>
          {workflows.map(([icon, title, detail], index) => {
            const accent = index % 2 ? t.violet : t.brand;
            return (
              <Fragment key={title}>
                <View
                  style={[
                    styles.metricIcon,
                    { backgroundColor: softFill(accent, t) },
                  ]}
                >
                  <FontAwesome6
                    name={icon}
                    size={l.isPhone ? 20 : 24}
                    color={accent}
                    aria-hidden={true}
                  />
                </View>
                <Heading level={3} style={[type.h4, styles.metricCaption]}>
                  {title}
                </Heading>
                <Text style={[type.bodySm, styles.metricDetail]}>{detail}</Text>
              </Fragment>
            );
          })}
        </Stagger>
      </View>

      <Reveal style={styles.storyPanel}>
        <View style={styles.storyTop}>
          <View style={styles.storyCol}>
            <Heading level={3} style={[type.h3, styles.storyTitle]}>
              See how the workflows fit together
            </Heading>
            <Text style={type.bodySm}>
              Explore examples for e-commerce, local services, and B2B teams.
            </Text>
          </View>

          <View style={styles.comparison}>
            <View style={styles.comparisonRow}>
              <Text style={[type.caption, styles.beforeHead]} numberOfLines={1}>
                Task
              </Text>
              {showArrow ? <View style={styles.arrowCell} /> : null}
              <Text style={[type.caption, styles.afterHead]} numberOfLines={1}>
                In your workspace
              </Text>
            </View>
            <Stagger
              step={80}
              delay={140}
              distance={14}
              style={[styles.comparisonRow, styles.comparisonRowBody]}
            >
              {comparisons.map(([icon, task, workspaceAction]) => (
                <Fragment key={task}>
                  <View style={styles.comparisonItem}>
                    <FontAwesome6
                      name={icon}
                      size={14}
                      color={t.textSubtle}
                      aria-hidden={true}
                    />
                    <Text style={[type.bodySm, styles.comparisonText]}>
                      {task}
                    </Text>
                  </View>
                  {showArrow ? (
                    <View style={styles.arrowCell}>
                      <ArrowLink width={46} color={t.textSubtle} />
                    </View>
                  ) : null}
                  <View
                    style={[styles.comparisonItem, styles.comparisonItemAfter]}
                  >
                    <View style={styles.comparisonCheck}>
                      <FontAwesome6
                        name="check"
                        size={11}
                        color={t.violet}
                        aria-hidden={true}
                      />
                    </View>
                    <Text
                      style={[
                        type.bodySm,
                        styles.comparisonText,
                        styles.comparisonAfter,
                      ]}
                    >
                      {workspaceAction}
                    </Text>
                  </View>
                </Fragment>
              ))}
            </Stagger>
          </View>
        </View>

        <View style={styles.storyCta}>
          <PrimaryButton
            label="Explore use cases"
            icon="arrow-right"
            iconRight
            size="md"
            full={l.isPhone}
            trackId="footer.outcomes.explore-use-cases"
            onPress={() => router.push(ROUTES.customers as never)}
          />
        </View>
      </Reveal>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* integrations (kept for API compatibility — not rendered by default) */
/* ------------------------------------------------------------------ */

export function IntegrationShelf() {
  const type = useTypeScale();
  const open = useOpenSection();
  const styles = useFooterStyles();
  const router = useRouter();
  return (
    <View style={open}>
      <View style={styles.shelfHeader}>
        <View style={styles.shelfHeaderCopy}>
          <SectionLabel>INTEGRATIONS</SectionLabel>
          <Heading level={2} style={[type.h1, styles.shelfHeading]}>
            Connect the channels you already use.
          </Heading>
          <Text style={[type.body, styles.shelfSub]}>
            Your data stays connected. Your workflow stays in one place.
          </Text>
        </View>
        <SecondaryButton
          label="View integrations"
          size="md"
          trackId="footer.shelf.view-integrations"
          onPress={() => router.push(ROUTES.integrations as never)}
        />
      </View>
      <View style={styles.integrationRow}>
        {integrations.map(([icon, label, color]) => (
          <View key={label} style={styles.integration}>
            <BrandTile icon={icon} color={color} size={58} label={label} />
            <Text
              style={[type.caption, styles.integrationLabel]}
              numberOfLines={1}
            >
              {label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* pricing                                                             */
/* ------------------------------------------------------------------ */

export function PricingShelf({
  onStartFree,
}: Pick<V5PublicFooterProps, "onStartFree">) {
  const t = useTokens();
  const type = useTypeScale();
  const styles = useFooterStyles();
  // The product lives outside this app, so signup is the honest default for
  // every plan CTA unless the host page overrides it.
  const startFree = onStartFree ?? (() => goToRegister());
  // A band, with the plans themselves still carded — a pricing plan is a
  // discrete object you compare and choose, which is what a card is for.
  return (
    <Band
      tone="surface"
      art={{ variant: "chart", color: t.brand, side: "right" }}
    >
      <Reveal>
        <SectionLabel>PRICING</SectionLabel>
        <Heading level={2} style={[type.h1, styles.shelfHeading]}>
          Start lean. Scale when growth demands it.
        </Heading>
      </Reveal>
      <View style={styles.planRow}>
        {/* Not <Stagger>: the featured card carries its own style and its own
            settle, so each card gets an explicit Reveal. */}
        {plans.map((plan, index) => (
          <Reveal
            key={plan.name}
            testID="public-pricing-plan"
            delay={index * 100}
            scale={plan.featured}
            style={
              plan.featured ? [styles.plan, styles.planFeatured] : styles.plan
            }
          >
            <View style={styles.planHead}>
              <Text style={[type.h4, styles.planName]} numberOfLines={1}>
                {plan.name}
              </Text>
              {plan.featured ? (
                <Text style={[type.caption, styles.popular]} numberOfLines={1}>
                  Included credits
                </Text>
              ) : null}
            </View>
            <Text style={[type.h2, styles.planPrice]} numberOfLines={1}>
              {plan.price}
              <Text style={styles.perMonth}>
                {plan.price !== "Free" ? " /mo" : ""}
              </Text>
            </Text>
            <Text style={[type.caption, styles.credits]} numberOfLines={1}>
              {plan.credits}
            </Text>
            <View style={styles.features}>
              {plan.features.map((feature) => (
                <View key={feature} style={styles.featureRow}>
                  <FontAwesome6
                    name="check"
                    size={12}
                    color={t.successText}
                    aria-hidden={true}
                  />
                  <Text style={[type.bodySm, styles.feature]}>{feature}</Text>
                </View>
              ))}
            </View>
            <PrimaryButton
              label="Create account"
              size="sm"
              full
              trackId={`footer.pricing.${plan.name.toLowerCase()}`}
              onPress={startFree}
            />
          </Reveal>
        ))}
      </View>
      <Text style={[type.caption, styles.planNote]}>
        {PUBLIC_ANNUAL_SUMMARY}. Included credits reset monthly; purchased
        credits carry over. Manage your subscription in Billing.
      </Text>
    </Band>
  );
}

/* ------------------------------------------------------------------ */
/* growth CTA                                                          */
/* ------------------------------------------------------------------ */

/**
 * The signature swoosh, sweeping in from the corner it lives in — once, as the
 * banner reveals. The banner clips its overflow, so the mark slides out of the
 * corner rather than off the page. Never loops: it is a brand mark, not an
 * animation.
 */
function SignatureMark({ width, height }: { width: number; height: number }) {
  const styles = useFooterStyles();
  const sweep = useGrowIn({ duration: 620, delay: 240 });
  const animated = useAnimatedStyle(() => {
    const p = sweep.progress.value;
    return {
      opacity: p,
      transform: [{ translateX: (1 - p) * 44 }, { translateY: (1 - p) * 28 }],
    };
  });
  return (
    <Animated.View
      ref={sweep.ref as never}
      style={[styles.ctaSignature, animated]}
      pointerEvents="none"
    >
      <Svg
        width={width}
        height={height}
        viewBox="0 0 220 140"
        aria-hidden={true}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Path d="M220 0V140H95C153 119 192 74 220 0Z" fill={SIGNATURE.wedge} />
        <Path
          d="M220 0C194 67 157 111 103 140"
          fill="none"
          stroke={SIGNATURE.arc}
          strokeWidth={3}
          strokeLinecap="round"
        />
      </Svg>
    </Animated.View>
  );
}

export function GrowthCta({
  onStartFree,
  onBookDemo,
}: Pick<V5PublicFooterProps, "onStartFree" | "onBookDemo">) {
  const t = useTokens();
  const l = useLayout();
  const type = useTypeScale();
  const styles = useFooterStyles();
  const router = useRouter();
  // Defaults, so the site-wide CTA works on every page rather than only on the
  // ones that remember to pass handlers. There is no demo video: a demo is a
  // conversation, so it goes to Contact with the topic preselected.
  const startFree = onStartFree ?? (() => goToRegister());
  const bookDemo =
    onBookDemo ?? (() => router.push(contactHref("demo") as never));
  // Sized to clear the action panel that sits over the banner's right side, so
  // the signature still reads as a corner mark rather than a sliver.
  const signature = l.isPhone
    ? { width: 150, height: 95 }
    : l.isTablet
      ? { width: 240, height: 153 }
      : { width: 330, height: 210 };
  return (
    // The banner reveals as one unit — the copy and the action panel belong to
    // the same object, so nothing inside it moves separately.
    <Reveal>
      <LinearGradient
        colors={[t.ctaGradient[0], t.ctaGradient[1], t.ctaGradient[2]]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        testID="public-growth-cta"
        style={styles.cta}
      >
        {/* Deepens the gradient so the copy clears 4.5:1 on the lightest stop
          (light's #008cf8 scored 3.44:1 under white on its own). Painted first,
          so every sibling below renders on top of it. Grey's arc is authored
          against this scrim rather than rescued by it: 9.67:1 at its first stop
          after the 22% pass. */}
        <View style={styles.ctaScrim} pointerEvents="none" />
        {/* Signature swoosh, painted over the scrim but under the copy/panel. */}
        <SignatureMark width={signature.width} height={signature.height} />
        <View testID="public-growth-copy" style={styles.ctaCopy}>
          <View style={styles.ctaSpark}>
            <FontAwesome6
              name="wand-magic-sparkles"
              size={l.isPhone ? 22 : 26}
              color={t.textOnBrand}
              aria-hidden={true}
            />
          </View>
          <Heading level={2} style={[type.h2, styles.ctaTitle]}>
            Ready to move AI beyond assistance?
          </Heading>
          <Text style={[type.body, styles.ctaBody]}>
            One intelligent system across your work, customers, content, tools
            and decisions — with FlowAgent executing inside the authority you
            define.
          </Text>
        </View>
        <View style={styles.ctaPanel}>
          <PrimaryButton
            label="Create account"
            size="md"
            full
            trackId="footer.cta.start-free"
            onPress={startFree}
          />
          {/* No walkthrough video exists, so "see it in action" books the real
              conversation rather than opening a player with nothing behind it. */}
          <SecondaryButton
            label="See FlowAgent in action"
            size="md"
            full
            trackId="footer.cta.see-in-action"
            onPress={bookDemo}
          />
          <Text style={[type.caption, styles.ctaProof]}>
            No credit card • Governed authority
          </Text>
        </View>
      </LinearGradient>
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */
/* navigation                                                          */
/* ------------------------------------------------------------------ */

/**
 * The platform status link.
 *
 * It used to be a styled `Pressable` inside `<Link asChild>`, and it shipped
 * with **no stylesheet at all** — a 39px-tall, transparent, borderless column
 * with the dot stacked above the label. `asChild` merges the child's props into
 * the anchor by *spreading* them (expo-router's Slot → Radix `mergeProps`), and
 * a Pressable `style` written as a function — `({ pressed }) => …` — spreads to
 * nothing, because a function has no own enumerable properties. The two sibling
 * `asChild` links in this footer survive purely because their styles are plain
 * objects.
 *
 * So the layout lives on the `Link` itself, the way the header's nav buttons
 * do, and the press feedback becomes hover on a wrapper — the same pattern as
 * `MegaLink`. A `Link` renders a `Text`, which react-native-web lays out as
 * `display: inline` until told otherwise, hence the explicit `display: 'flex'`
 * in `statusPill`.
 */
function StatusLink() {
  const t = useTokens();
  const type = useTypeScale();
  const styles = useFooterStyles();
  const [hovered, setHovered] = useState(false);
  return (
    <View
      style={styles.statusPillWrap}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <Link
        href={ROUTES.status as never}
        accessibilityRole="link"
        style={[styles.statusPill, hovered && styles.statusPillHover] as never}
      >
        <FontAwesome6
          name="circle-info"
          size={12}
          color={t.brand}
          aria-hidden={true}
        />
        <Text style={[type.caption, styles.statusText]} numberOfLines={1}>
          Platform status
        </Text>
        <FontAwesome6
          name="arrow-right"
          size={11}
          color={t.brand}
          aria-hidden={true}
        />
      </Link>
    </View>
  );
}

function WideFooterNavigation() {
  const type = useTypeScale();
  const open = useOpenSection();
  const styles = useFooterStyles();
  const router = useRouter();
  return (
    <View style={[open, styles.navigation]}>
      <View style={styles.brandColumn}>
        {/* Not decorative and not inside a labelled link: this wordmark is the
            only thing naming the site at the foot of every page. */}
        <ImageAsset
          source={require("../../../assets/images/v5w/flowsmartly-logo.png")}
          style={styles.logo}
          contentFit="contain"
          contentPosition="left"
          alt="FlowSmartly"
        />
        {/* Echoes the site's category claim rather than naming three commercial
            verbs — this line sits under the logo on all 44 routes, including
            the nonprofit and service-organization pages. */}
        <Text style={[type.bodySm, styles.tagline]}>
          The agentic business operating system.
        </Text>
        <View style={styles.socials}>
          {socialProfiles.map(([icon, label, color, url]) => (
            <BrandTile
              key={label}
              icon={icon}
              color={color}
              size={44}
              label={label}
              onPress={() => Linking.openURL(url)}
            />
          ))}
        </View>

        {/*
          The brand rail used to end at the social tiles, leaving ~244px of void
          beside the six link columns on every page. These two rows are the two
          things a visitor plausibly wants from a footer that the link columns do
          not already give them: a way to hear about releases, and the live state
          of the platform. Not a second newsletter form — the field lives on
          Resources; this is a link to the same honest destination.
        */}
        <View style={styles.brandExtras}>
          <Text style={[type.bodySm, styles.extraTitle]}>Product updates</Text>
          <Text style={[type.caption, styles.extraNote]}>
            One email a month: what shipped, what changed, and one thing worth
            trying.
          </Text>
          <SecondaryButton
            label="Get product updates"
            icon="envelope-open-text"
            size="md"
            full
            trackId="footer.nav.product-updates"
            onPress={() => router.push(contactHref("updates") as never)}
          />
          <StatusLink />
        </View>
      </View>
      <View style={styles.linkGroups}>
        {FOOTER_GROUPS.map((group) => (
          <View key={group.title} style={styles.linkGroup}>
            <Text style={[type.bodySm, styles.groupTitle]} numberOfLines={1}>
              {group.title}
            </Text>
            {group.links.map((link) => (
              <Link key={link.href} href={link.href as never} asChild>
                <Pressable accessibilityRole="link" style={styles.linkRow}>
                  {/* two lines fit inside the 44px row, so a long label ("Agent
                      Marketplace") wraps in a narrow column instead of clipping */}
                  <Text style={[type.bodySm, styles.link]} numberOfLines={2}>
                    {link.label}
                  </Text>
                </Pressable>
              </Link>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* phone navigation                                                    */
/* ------------------------------------------------------------------ */

/**
 * Four sections on a phone, not six columns.
 *
 * The wide rail prints all six groups with every link showing — forty link
 * rows, a brand column with a tagline, an updates block and a status pill.
 * Measured at 390px, that footer was most of a 2,243px block on every route.
 * The same links stay reachable here, consolidated into four accordions that
 * arrive collapsed.
 *
 * The sections are **derived** from FOOTER_GROUPS rather than retyped, so a
 * link added to nav.ts appears on the phone without this file changing.
 */
const PHONE_SECTIONS: { title: string; groups: string[] }[] = [
  { title: "Platform", groups: ["Platform"] },
  { title: "Solutions", groups: ["Solutions"] },
  // The learning story is one idea to a visitor, not two columns.
  { title: "Learn", groups: ["Learn", "FlowLearner"] },
  // Legal rides with Company: those five links are also in the bottom bar,
  // which is where the wide footer already repeats them.
  { title: "Company", groups: ["Company", "Legal"] },
];

function usePhoneSections(): NavGroup[] {
  return useMemo(() => {
    const named = new Set<string>();
    for (const section of PHONE_SECTIONS)
      for (const title of section.groups) named.add(title);

    const collect = (titles: string[]): NavLink[] => {
      const links: NavLink[] = [];
      const hrefs = new Set<string>();
      for (const title of titles) {
        const group = FOOTER_GROUPS.find(
          (candidate) => candidate.title === title,
        );
        for (const link of group?.links ?? []) {
          if (hrefs.has(link.href)) continue;
          hrefs.add(link.href);
          links.push(link);
        }
      }
      return links;
    };

    const sections = PHONE_SECTIONS.map(({ title, groups }) => ({
      title,
      links: collect(groups),
    }));

    // A group nav.ts grows that these four do not name would otherwise be
    // unreachable on a phone, so it lands in the last section rather than
    // disappearing silently.
    const last = sections[sections.length - 1];
    const held = new Set(last.links.map((link) => link.href));
    for (const group of FOOTER_GROUPS) {
      if (named.has(group.title)) continue;
      for (const link of group.links) {
        if (held.has(link.href)) continue;
        held.add(link.href);
        last.links.push(link);
      }
    }
    return sections;
  }, []);
}

/**
 * One link inside an expanded section.
 *
 * The press feedback lives on a wrapper rather than on the link itself:
 * `asChild` spreads the child's props onto the anchor, so a Pressable `style`
 * written as a function spreads to nothing (see StatusLink above). Pointer
 * events on a View survive, and they fire for touch as well as for a mouse.
 */
function PhoneNavLink({ link }: { link: NavLink }) {
  const type = useTypeScale();
  const styles = useFooterStyles();
  const [active, setActive] = useState(false);
  return (
    <View
      onPointerEnter={() => setActive(true)}
      onPointerLeave={() => setActive(false)}
      onPointerDown={() => setActive(true)}
      onPointerUp={() => setActive(false)}
      onPointerCancel={() => setActive(false)}
    >
      <Link
        href={link.href as never}
        accessibilityRole="link"
        style={
          [styles.phoneLinkRow, active && styles.phoneLinkRowActive] as never
        }
      >
        <Text
          style={[
            type.bodySm,
            styles.phoneLinkText,
            active && styles.phoneLinkTextActive,
          ]}
          numberOfLines={1}
        >
          {link.label}
        </Text>
      </Link>
    </View>
  );
}

function PhoneFooterNavigation() {
  const t = useTokens();
  const type = useTypeScale();
  const styles = useFooterStyles();
  const router = useRouter();
  const sections = usePhoneSections();
  // Independent toggles, all closed on arrival. Keyed by title rather than by
  // index, so a change to PHONE_SECTIONS cannot open the wrong section.
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  return (
    <View style={styles.phoneNav}>
      <View style={styles.phoneBrandRow}>
        {/* The only wordmark in the footer, and the only thing naming the site
            down here. The tagline that used to sit under it is dropped on a
            phone: the logo already says FlowSmartly, and the line cost a row
            on all 44 routes. */}
        <ImageAsset
          source={require("../../../assets/images/v5w/flowsmartly-logo.png")}
          style={styles.phoneLogo}
          contentFit="contain"
          contentPosition="left"
          alt="FlowSmartly"
        />
        <View style={styles.socials}>
          {socialProfiles.map(([icon, label, color, url]) => (
            <BrandTile
              key={label}
              icon={icon}
              color={color}
              size={44}
              label={label}
              onPress={() => Linking.openURL(url)}
            />
          ))}
        </View>
      </View>

      <View style={styles.phoneSections}>
        {sections.map((group) => {
          const isOpen = expanded[group.title] === true;
          return (
            <View key={group.title} style={styles.phoneSection}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: isOpen }}
                aria-expanded={isOpen}
                accessibilityLabel={`${group.title} links`}
                onPress={() =>
                  setExpanded((previous) => ({
                    ...previous,
                    [group.title]: !previous[group.title],
                  }))
                }
                style={({ pressed }) => [
                  styles.phoneHeader,
                  pressed && styles.phoneHeaderPressed,
                ]}
              >
                <Text
                  style={[type.bodySm, styles.phoneHeaderText]}
                  numberOfLines={1}
                >
                  {group.title}
                </Text>
                <View style={styles.phoneToggle}>
                  <FontAwesome6
                    name={isOpen ? "chevron-up" : "chevron-down"}
                    size={12}
                    color={t.textMuted}
                    aria-hidden={true}
                  />
                </View>
              </Pressable>
              {isOpen ? (
                <View style={styles.phoneLinks}>
                  {group.links.map((link) => (
                    <PhoneNavLink key={link.href} link={link} />
                  ))}
                  {/* "Product updates" was a heading, a paragraph and a
                      full-width button on the brand rail. Here it is one row,
                      pointing at the same honest destination. */}
                  {group.title === "Company" ? (
                    <Pressable
                      accessibilityRole="link"
                      accessibilityLabel="Get product updates"
                      onPress={() =>
                        router.push(contactHref("updates") as never)
                      }
                      style={({ pressed }) => [
                        styles.phoneLinkRow,
                        pressed && styles.phoneLinkRowActive,
                      ]}
                    >
                      <Text
                        style={[type.bodySm, styles.phoneLinkText]}
                        numberOfLines={1}
                      >
                        Product updates
                      </Text>
                      <FontAwesome6
                        name="envelope-open-text"
                        size={14}
                        color={t.textSubtle}
                        aria-hidden={true}
                      />
                    </Pressable>
                  ) : null}
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    </View>
  );
}

/**
 * A phone gets four collapsed sections; tablet and desktop keep the six-column
 * rail exactly as it was. Mobile is the baseline here, not the wide layout with
 * its `flexDirection` flipped — the two are genuinely different objects.
 */
export function FooterNavigation() {
  const l = useLayout();
  // A named second `nav` landmark: forty-odd links to the rest of the site is
  // navigation by any definition, and naming it is what keeps it from
  // colliding with the header's "Main" in a screen reader's landmark list.
  return (
    <View role="navigation" aria-label="Footer">
      {l.isPhone ? <PhoneFooterNavigation /> : <WideFooterNavigation />}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* root                                                                */
/* ------------------------------------------------------------------ */

/**
 * The marketing stack that closes a page: outcomes, pricing, the growth CTA.
 *
 * Deliberately **not** part of the site footer. These are page content — a
 * visitor jumping to `contentinfo` is looking for the link directory and the
 * legal bar, not a pricing table — so `PageShell` renders this inside `<main>`
 * and `V5SiteFooter` as its sibling. The two used to share one wrapper View
 * whose only job was the trailing page padding; that padding moved to the
 * footer, which is still the last thing on the page, so the layout is
 * unchanged.
 */
export function V5PageEnd({
  showProof = true,
  showIntegrations = true,
  showPricing = true,
  showCta = true,
  onStartFree,
  onBookDemo,
}: V5PublicFooterProps) {
  return (
    <>
      {showProof && <OutcomesProof />}
      {showIntegrations && <IntegrationShelf />}
      {showPricing && <PricingShelf onStartFree={onStartFree} />}
      {showCta && (
        <GrowthCta onStartFree={onStartFree} onBookDemo={onBookDemo} />
      )}
    </>
  );
}

/**
 * The site footer proper: the link directory and the legal bar — and the
 * page's one `contentinfo` landmark.
 *
 * `role`, not `accessibilityRole`: react-native's `AccessibilityRole` union
 * has never carried the document-structure roles, `Role` does, and
 * react-native-web renders `contentinfo` as a real `<footer>`.
 */
/** Home-only rendition of the existing footer authority and update-request handoff. */
function PremiumSiteFooter() {
  const t = useTokens();
  const router = useRouter();
  const ref = useRef<View>(null);
  const visible = useSceneVisible(ref);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const continueUpdates = () => {
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    router.push(contactHref("updates", { email: value }) as never);
  };
  return (
    <View
      ref={ref}
      role="contentinfo"
      testID="premium-site-footer"
      style={{ fontFamily: FONT_SANS } as ViewStyle}
      {...{ dataSet: { storyActive: visible } }}
    >
      <View testID="premium-footer-waves" pointerEvents="none">
        <ResponsiveArt
          name="premium/footer-waves"
          alt=""
          fit="cover"
          sizes="100vw"
          style={{ width: "100%", height: "100%" }}
        />
      </View>
      <View testID="premium-footer-main">
        <View testID="premium-footer-brand">
          <Link
            href={ROUTES.home as never}
            accessibilityLabel="FlowSmartly home"
          >
            <ImageAsset
              source={require("../../../assets/images/v5w/flowsmartly-logo.png")}
              alt="FlowSmartly"
              contentFit="contain"
              style={{ width: 190, height: 48 }}
            />
          </Link>
          <Text>The agentic business operating system.</Text>
          <View testID="premium-footer-socials">
            {socialProfiles.map(([icon, label, , url]) => (
              <Link
                key={url}
                href={url as never}
                target="_blank"
                rel="noopener noreferrer"
                accessibilityLabel={label}
                {...satinControlData("lavender", "icon")}
              >
                <BrandLogo
                  name={icon === "linkedin-in" ? "linkedin" : icon}
                  size={18}
                  color={t.textOnBrand}
                  label={label}
                />
              </Link>
            ))}
          </View>
          <Link href={ROUTES.status as never}>
            Platform status{" "}
            <FontAwesome6 name="arrow-right" size={11} aria-hidden />
          </Link>
        </View>
        <View
          role="navigation"
          aria-label="Footer"
          testID="premium-footer-links"
        >
          {FOOTER_GROUPS.map((group) => (
            <View key={group.title} testID="premium-footer-group">
              <Text accessibilityRole="header" aria-level={3}>{group.title}</Text>
              {group.links.map((link) => (
                <Link key={link.href} href={link.href as never}>
                  {link.label}
                </Link>
              ))}
            </View>
          ))}
        </View>
        <View testID="premium-footer-updates">
          <View testID="premium-footer-sculpture" pointerEvents="none">
            <ResponsiveArt
              name="premium/footer-brand"
              alt=""
              sizes="150px"
              style={{ width: "100%", height: "100%" }}
            />
          </View>
          <View style={{ flexDirection: "row", gap: 9, alignItems: "center" }}>
            <FontAwesome6 name="envelope" size={20} color={premiumTokens(t).signals.lavender} aria-hidden />
            <Text accessibilityRole="header" aria-level={3}>Get product updates</Text>
          </View>
          <Text>Explore what’s new in FlowSmartly.</Text>
          <View testID="premium-updates-field">
            <TextInput
              accessibilityLabel="Email for product updates request"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              placeholder="Enter your email"
              placeholderTextColor={t.textMuted}
              value={email}
              onChangeText={setEmail}
              onSubmitEditing={continueUpdates}
              style={{
                flexGrow: 1,
                flexShrink: 1,
                minWidth: 0,
                fontSize: 13,
                paddingHorizontal: 12,
                minHeight: 46,
              }}
            />
            <SatinControl
              tone="lavender"
              variant="primary"
              accessibilityRole="button"
              accessibilityLabel="Continue to product updates request"
              onPress={continueUpdates}
              style={{
                width: 44,
                minHeight: 44,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <FontAwesome6 name="paper-plane" size={16} aria-hidden />
            </SatinControl>
          </View>
          <Text testID="premium-updates-disclosure">
            Continue to our updates request form. Nothing is sent here.
          </Text>
          {error ? (
            <Text accessibilityRole="alert" style={{ color: t.text }}>
              {error}
            </Text>
          ) : null}
        </View>
      </View>
      <View testID="premium-footer-legal">
        <Text>© 2026 FlowSmartly. All rights reserved.</Text>
        <View>
          {LEGAL_LINKS.map((link) => (
            <Link key={link.href} href={link.href as never}>
              {link.label}
            </Link>
          ))}
          <ConsentFooterLink useVisibleLabel />
        </View>
      </View>
    </View>
  );
}

export function V5SiteFooter({
  presentation,
}: { presentation?: "premium" } = {}) {
  const type = useTypeScale();
  const styles = useFooterStyles();
  // On a phone the legal row wraps, and a divider is its own flex item, so it
  // was left hanging at the end of a line ("GDPR |"). There the links' own
  // padding separates them; the dividers are for one unwrapped row.
  const divided = !useLayout().isPhone;
  if (presentation === "premium") return <PremiumSiteFooter />;
  return (
    <View role="contentinfo" style={styles.siteFooter}>
      <FooterNavigation />
      <View style={styles.bottom}>
        <Text style={[type.caption, styles.bottomText]}>
          © 2026 FlowSmartly. All rights reserved.
        </Text>
        <View style={styles.legalRow}>
          {LEGAL_LINKS.map((link, index) => (
            <Fragment key={link.href}>
              {index > 0 && divided ? (
                <View style={styles.legalDivider} />
              ) : null}
              <Link href={link.href as never} asChild>
                <Pressable accessibilityRole="link" style={styles.legalLink}>
                  <Text
                    style={[type.caption, styles.legalLinkText]}
                    numberOfLines={1}
                  >
                    {link.label}
                  </Text>
                </Pressable>
              </Link>
            </Fragment>
          ))}
          {/* Withdrawing consent has to be as reachable as giving it, so the
              entry point sits in the legal bar on every page. */}
          {divided ? <View style={styles.legalDivider} /> : null}
          <ConsentFooterLink />
        </View>
      </View>
    </View>
  );
}

/**
 * Both halves in page order.
 *
 * Kept so anything rendering the whole tail at once still can — but note that
 * a caller placing this inside a landmark of its own puts `contentinfo` inside
 * that landmark, which is a violation. `PageShell` renders the two pieces
 * separately for exactly that reason.
 */
export function V5PublicFooter(props: V5PublicFooterProps) {
  return (
    <>
      <V5PageEnd {...props} />
      <V5SiteFooter />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* styles                                                              */
/* ------------------------------------------------------------------ */

/** the brand rail of the footer nav — wide enough for six 44px social tiles */
const BRAND_COLUMN = 304;

function createStyles(t: ThemeTokens, l: Layout) {
  const type = buildTypeScale(l, t);
  const phone = l.isPhone;
  /** the story panel and the nav split into two rails above this width */
  const stacked = l.isStacked;
  const gridGap = phone ? 12 : 18;

  /** usable width inside a section card (the page itself caps at maxContent) */
  const contentWidth = Math.max(
    280,
    Math.min(l.width, BP.maxContent) - l.gutter * 2 - l.sectionPad * 2,
  );

  /**
   * Percentage basis for one cell of an `n`-column wrapped grid, with the px
   * gaps discounted, so a cell can be pinned to its column width instead of
   * growing. A trailing card used to stretch across its whole row (the 768px
   * Business plan spanning 677px next to two 330px cards) — cells now keep the
   * grid, and a short last row simply leaves the empty cells empty.
   * Percentages resolve against the real container, so a scrollbar or a stray
   * pixel can never push the last cell onto a new line.
   */
  const cellPct = (
    columns: number,
    gap: number,
    container = contentWidth,
  ): `${number}%` => {
    if (columns <= 1) return "100%";
    const gapPct = ((gap * (columns - 1)) / container) * 100;
    const pct = Math.max(
      10,
      Math.floor(((100 - gapPct - 0.5) / columns) * 100) / 100,
    );
    return `${pct}%` as `${number}%`;
  };

  // 4 workflow cards: 1-up on phone, 2-up while the page is stacked, 4-up above it.
  // `gridColumns(4)` caps at 3 between 1024 and 1440, which would orphan the
  // fourth card on its own row, so the count uses the shared `isStacked` flag
  // (BP.split) rather than a per-section width threshold.
  const metricColumns = phone ? 1 : stacked ? 2 : 4;
  const metricBasis =
    metricColumns === 1 ? "100%" : metricColumns === 2 ? "48%" : "23%";

  // Three plans stack until all three fit; no orphan third card at tablet widths.
  const planColumns = l.gridColumns(3) === 3 ? 3 : 1;
  const planBasis = cellPct(planColumns, gridGap);

  // 4 nav groups: 2-up on phone, 4-up above it — both divide evenly, so no row
  // is ever left with a single stretched group. Legal lives in the bottom bar.
  // Six groups divide evenly at 2 / 3 / 6, so a wrapped row is never short.
  const navColumns = phone ? 2 : l.isStacked ? 3 : 6;
  const navBasis = cellPct(
    navColumns,
    18,
    stacked ? contentWidth : Math.max(240, contentWidth - BRAND_COLUMN - 28),
  );

  return StyleSheet.create({
    // The page's trailing padding. It used to sit on a wrapper around the
    // whole tail; the footer is still the last thing on the page, so it lands
    // in exactly the same place.
    siteFooter: { paddingBottom: l.sectionGap * 2 },

    /* -------------------------------------------------- outcomes */
    outcomesSection: { gap: gridGap + 6 },
    outcomeHeading: { alignItems: "center", gap: 10 },
    outcomesHeadingText: {
      textAlign: "center",
      maxWidth: 860,
      alignSelf: "center",
    },

    metricGrid: { flexDirection: "row", flexWrap: "wrap", gap: gridGap },
    metricCard: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: metricBasis,
      minWidth: 0,
      gap: 6,
      borderWidth: 1,
      borderColor: t.border,
      borderRadius: 16,
      backgroundColor: t.surfaceRaised,
      padding: phone ? 16 : 20,
    },
    metricIcon: {
      width: phone ? 44 : 52,
      height: phone ? 44 : 52,
      borderRadius: 26,
      alignItems: "center",
      justifyContent: "center",
      flexGrow: 0,
      flexShrink: 0,
    },

    metricCaption: { marginTop: 8 },
    metricDetail: { color: t.textMuted },

    /* -------------------------------------------------- story panel */
    storyPanel: {
      borderWidth: 1,
      borderColor: t.border,
      borderRadius: 16,
      backgroundColor: t.surfaceMuted,
      padding: phone ? 16 : 22,
      gap: 20,
    },
    storyTop: {
      flexDirection: stacked ? "column" : "row",
      alignItems: "stretch",
      gap: stacked ? 20 : 28,
    },
    storyCol: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: stacked ? "auto" : 0,
      width: stacked ? "100%" : undefined,
      minWidth: 0,
      gap: 16,
    },
    storyTitle: { color: t.text, fontWeight: "700" },
    comparison: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: stacked ? "auto" : 0,
      width: stacked ? "100%" : undefined,
      minWidth: 0,
      borderLeftWidth: stacked ? 0 : 1,
      borderLeftColor: t.divider,
      borderTopWidth: stacked ? 1 : 0,
      borderTopColor: t.divider,
      paddingLeft: stacked ? 0 : 26,
      paddingTop: stacked ? 18 : 0,
    },
    comparisonRow: {
      flexDirection: "row",
      alignItems: "center",
      minHeight: 44,
      gap: 8,
    },
    comparisonRowBody: {
      borderTopWidth: 1,
      borderTopColor: t.divider,
      minHeight: phone ? 54 : 48,
    },
    comparisonItem: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: 0,
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
    },
    // The "after" value is the payoff and carries a 24px check, so on phone it
    // gets the wider share of the table.
    comparisonItemAfter: { flexGrow: phone ? 1.3 : 1 },
    comparisonText: {
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 0,
      color: t.textMuted,
    },
    comparisonAfter: { color: t.text, fontWeight: "600" },
    comparisonCheck: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: softFill(t.violet, t),
      alignItems: "center",
      justifyContent: "center",
      flexGrow: 0,
      flexShrink: 0,
    },
    arrowCell: {
      width: phone ? 34 : 46,
      flexGrow: 0,
      flexShrink: 0,
      alignItems: "center",
      justifyContent: "center",
    },
    beforeHead: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: 0,
      color: t.textSubtle,
      fontWeight: "700",
    },
    afterHead: {
      flexGrow: phone ? 1.3 : 1,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: 0,
      color: accentText(t.violet, t),
      fontWeight: "700",
    },
    storyCta: { alignItems: "flex-start" },

    /* -------------------------------------------------- shelves */
    shelfHeader: {
      flexDirection: stacked ? "column" : "row",
      alignItems: stacked ? "flex-start" : "flex-end",
      justifyContent: "space-between",
      gap: 18,
    },
    shelfHeaderCopy: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: stacked ? "auto" : 0,
      width: stacked ? "100%" : undefined,
      minWidth: 0,
      gap: 10,
    },
    shelfHeading: { marginTop: 12 },
    shelfSub: { maxWidth: 620 },
    integrationRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 14,
      marginTop: 20,
    },
    integration: { alignItems: "center", gap: 7, width: 72 },
    integrationLabel: { color: t.textMuted, textAlign: "center" },
    brandTile: {
      borderWidth: 1,
      borderColor: t.border,
      borderRadius: 12,
      backgroundColor: t.surfaceRaised,
      alignItems: "center",
      justifyContent: "center",
    },

    /* -------------------------------------------------- pricing */
    planRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "flex-start",
      alignItems: "stretch",
      gap: gridGap,
      marginTop: 22,
    },
    plan: {
      // no flexGrow: at 2-up the trailing Business card must stay one column
      // wide instead of stretching across the full row.
      flexGrow: 0,
      flexShrink: 1,
      flexBasis: planBasis,
      maxWidth: planBasis,
      minWidth: 0,
      borderWidth: 1,
      borderColor: t.border,
      borderRadius: 16,
      backgroundColor: t.surfaceRaised,
      padding: phone ? 18 : 20,
      gap: 4,
    },
    planFeatured: {
      borderWidth: 2,
      borderColor: t.violet,
      ...(elevation(t, 2) as ViewStyle),
    },
    planHead: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      minWidth: 0,
    },
    planName: { flexShrink: 1, minWidth: 0 },
    popular: {
      flexGrow: 0,
      flexShrink: 0,
      color: t.chipText,
      backgroundColor: t.chipBg,
      borderRadius: 999,
      paddingHorizontal: 9,
      paddingVertical: 3,
      fontWeight: "700",
      overflow: "hidden",
    },
    planPrice: { marginTop: 4 },
    perMonth: { ...type.caption, fontWeight: "600", color: t.textSubtle },
    credits: { color: t.textSubtle },
    features: { flexGrow: 1, gap: 9, marginTop: 16, marginBottom: 18 },
    featureRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 9,
      minWidth: 0,
    },
    feature: { flexGrow: 1, flexShrink: 1, minWidth: 0, color: t.textMuted },
    planNote: { marginTop: 14, color: t.textSubtle },

    /* -------------------------------------------------- CTA */
    cta: {
      marginHorizontal: l.gutter,
      marginTop: l.sectionGap,
      borderRadius: l.radius,
      padding: l.sectionPad,
      flexDirection: stacked ? "column" : "row",
      flexWrap: stacked ? "nowrap" : "wrap",
      alignItems: stacked ? "stretch" : "center",
      gap: stacked ? 20 : 30,
      overflow: "hidden",
    },
    ctaScrim: {
      position: "absolute",
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: hexToRgba(t.shadowColor, 0.22),
    },
    ctaSignature: { position: "absolute", right: 0, bottom: 0 },
    ctaCopy: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: stacked ? "auto" : 320,
      maxWidth: "100%",
      width: stacked ? "100%" : undefined,
      minWidth: 0,
      gap: 10,
    },
    ctaSpark: {
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: hexToRgba(t.textOnBrand, 0.18),
      marginBottom: 4,
    },
    ctaTitle: { color: t.textOnBrand },
    // full-strength ink: at 17px this is "small text" for contrast purposes
    ctaBody: { color: t.textOnBrand, maxWidth: 560 },
    ctaPanel: {
      flexGrow: 0,
      flexShrink: 0,
      flexBasis: "auto",
      width: stacked ? "100%" : 300,
      minWidth: 0,
      maxWidth: "100%",
      gap: 10,
      borderRadius: 16,
      backgroundColor: t.surface,
      padding: 16,
      ...(elevation(t, 2) as ViewStyle),
    },
    ctaProof: { textAlign: "center", color: t.textSubtle },

    /* -------------------------------------------------- navigation */
    navigation: {
      flexDirection: stacked ? "column" : "row",
      alignItems: "flex-start",
      gap: 28,
    },
    brandColumn: {
      flexGrow: 0,
      flexShrink: 0,
      flexBasis: "auto",
      // Wide enough for all six 44px social tiles on one line — at 260 the
      // last one wrapped onto a row of its own.
      width: stacked ? "100%" : BRAND_COLUMN,
      minWidth: 0,
      gap: 14,
    },
    logo: { width: 170, height: 42 },
    tagline: { color: t.textMuted },
    socials: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
    /** the updates + status block that keeps the brand rail from ending short */
    brandExtras: {
      marginTop: 4,
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: t.divider,
      gap: 10,
      // On a stacked footer the rail is full width; the block reads better held
      // to the same measure it has beside the link columns.
      maxWidth: stacked ? 420 : undefined,
    },
    extraTitle: { color: t.text, fontWeight: "800" },
    extraNote: { color: t.textMuted },
    // the hover region has to be the pill, not the rail it sits in, so the
    // wrapper shrinks to the link rather than stretching across the column
    statusPillWrap: { alignSelf: "flex-start", maxWidth: "100%" },
    statusPill: {
      minHeight: 44,
      // a Link is a Text: react-native-web leaves it inline unless this says
      // otherwise, and the row below would never take effect
      display: "flex",
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
      paddingHorizontal: 13,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: t.border,
      backgroundColor: t.surfaceMuted,
    },
    statusPillHover: { opacity: 0.85 },
    statusText: {
      color: t.text,
      fontWeight: "700",
      flexShrink: 1,
      minWidth: 0,
    },
    linkGroups: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: stacked ? "auto" : 0,
      width: stacked ? "100%" : undefined,
      minWidth: 0,
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "flex-start",
      gap: 18,
    },
    linkGroup: {
      // held to the column width so a wrapped group lines up with the group
      // above it instead of growing to half the footer.
      flexGrow: 0,
      flexShrink: 1,
      flexBasis: navBasis,
      maxWidth: navBasis,
      minWidth: 0,
    },
    groupTitle: { color: t.text, fontWeight: "800", marginBottom: 6 },
    linkRow: { minHeight: 44, justifyContent: "center" },
    link: { color: t.textMuted },

    /* ------------------------------------------ phone navigation */
    // Sized so the collapsed footer is an index, not a wall: a 44px brand row,
    // four 54px section headers, and nothing else painted until one is opened.
    phoneNav: {
      paddingHorizontal: l.gutter,
      paddingTop: 26,
      paddingBottom: 10,
      gap: 14,
    },
    phoneBrandRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      minHeight: 44,
      gap: 12,
    },
    phoneLogo: { width: 126, height: 34, flexGrow: 0, flexShrink: 0 },
    phoneSections: { borderTopWidth: 1, borderTopColor: t.divider },
    phoneSection: { borderBottomWidth: 1, borderBottomColor: t.divider },
    phoneHeader: {
      minHeight: 54,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      paddingRight: 2,
    },
    phoneHeaderPressed: { opacity: 0.6 },
    phoneHeaderText: {
      color: t.text,
      fontWeight: "800",
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 0,
    },
    phoneToggle: {
      width: 30,
      height: 30,
      borderRadius: 15,
      borderWidth: 1,
      borderColor: t.border,
      backgroundColor: t.surfaceMuted,
      alignItems: "center",
      justifyContent: "center",
      flexGrow: 0,
      flexShrink: 0,
    },
    phoneLinks: { paddingBottom: 8 },
    phoneLinkRow: {
      // a Link is a Text: react-native-web leaves it inline unless this says
      // otherwise, and the row below would never take effect
      display: "flex",
      minHeight: 46,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingLeft: 14,
      paddingRight: 10,
      borderRadius: 10,
    },
    phoneLinkRowActive: { backgroundColor: softFill(t.brand, t) },
    phoneLinkText: {
      color: t.textMuted,
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 0,
    },
    // any accent used as text goes through accentText, which guarantees 4.5:1
    phoneLinkTextActive: { color: accentText(t.brand, t), fontWeight: "600" },

    /* -------------------------------------------------- bottom bar */
    bottom: {
      marginHorizontal: l.gutter,
      marginTop: l.sectionGap,
      borderWidth: 1,
      borderColor: t.border,
      borderRadius: l.radius,
      backgroundColor: t.surface,
      paddingHorizontal: l.sectionPad,
      paddingVertical: 8,
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "space-between",
      gap: phone ? 4 : 10,
    },
    bottomText: { color: t.textSubtle },
    // The legal links used to be one run-on string; each is now its own 44px
    // target, separated by a rule rather than a word space.
    //
    // The flex properties are what make `flexWrap` do anything. As a plain row
    // child this kept its max-content width — 483px of links inside a 390px
    // phone — and the ScrollView's `overflow-x: hidden` quietly clipped the
    // tail, so "Cookie settings" was off-screen and untappable on a phone.
    // Withdrawing consent has to stay reachable, so it has to be able to shrink.
    legalRow: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: "auto",
      minWidth: 0,
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: phone ? "flex-start" : "flex-end",
      gap: 2,
    },
    legalLink: {
      minHeight: 44,
      justifyContent: "center",
      paddingHorizontal: 8,
      borderRadius: 8,
    },
    legalLinkText: { color: t.textMuted },
    legalDivider: { width: 1, height: 12, backgroundColor: t.borderStrong },
  });
}
