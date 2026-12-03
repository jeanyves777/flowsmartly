/** Presentation reuse only: routes and capability descriptions remain in their existing authorities. */
import { useEffect, useState, type ReactNode } from "react";
import { Text, View } from "react-native";
import {
  CampaignProductScene,
  CommerceProductScene,
  CreativeProductPreview,
  OrchestrationProductScene,
  PhoneProductScene,
} from "./home-product-scenes";
import { ROUTES } from "./nav";
import { BusinessOSDemo } from "./business-os-demo";
import { usePublicMotionPaused, useReducedMotion } from "./motion";
import { FONT_SANS, Heading, OpenSection, SatinControl } from "./ui";
import { usePremiumDesign } from "./premium-primitives";

const SCENES: Record<string, { kind: string; title: string; note: string }> = {
  [ROUTES.product]: {
    kind: "os",
    title: "One business. A connected view.",
    note: "Explore an illustrative workspace. All metrics are sample data.",
  },
  [ROUTES.flowAgent]: {
    kind: "automation",
    title: "From a goal to your next move.",
    note: "Explore sample coordination. You review every next move.",
  },
  [ROUTES.aiStudio]: {
    kind: "creative",
    title: "One idea. More creative possibilities.",
    note: "Explore original sample outputs across the Creative Studios.",
  },
  [ROUTES.social]: {
    kind: "Social",
    title: "Your campaign, brought together.",
    note: "Switch between illustrative channel previews. Nothing is published.",
  },
  [ROUTES.emailSms]: {
    kind: "Email",
    title: "Your message. A coordinated preview.",
    note: "Sample audience and content only. Nothing is sent.",
  },
  [ROUTES.ads]: {
    kind: "Ads",
    title: "Give your next campaign a direction.",
    note: "Illustrative creative and campaign planning. No ad spend or publication.",
  },
  [ROUTES.analytics]: {
    kind: "os",
    title: "See the signals in context.",
    note: "Interactive sample business signals, not live analytics.",
  },
  [ROUTES.flowshop]: {
    kind: "FlowShop",
    title: "A collection, ready to explore.",
    note: "Illustrative storefront presentation. No store is created or published.",
  },
  [ROUTES.websiteBuilder]: {
    kind: "Websites & SEO",
    title: "A new look, taking shape.",
    note: "Explore a sample website composition. No site is provisioned.",
  },
  [ROUTES.listsmartly]: {
    kind: "ListSmartly",
    title: "Bring your business presence into view.",
    note: "A sample recorded-source preview. No directory submission occurs.",
  },
  [ROUTES.customAutomation]: {
    kind: "automation",
    title: "Connected work. Clear decisions.",
    note: "Explore sample coordination stages without executing a workflow.",
  },
  [ROUTES.videoStudio]: {
    kind: "film",
    title: "Let your next story move.",
    note: "Original generated motion studies. No generation runs for visitors.",
  },
};
export function PublicPhonePreview() {
  const [stage, setStage] = useState(0);
  const [playing, setPlaying] = useState(false);
  const paused = usePublicMotionPaused();
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!playing || paused || reduced || stage === 3) return;
    const timer = setTimeout(
      () => setStage((s) => Math.min(3, s + 1)),
      stage === 1 ? 2800 : 5000,
    );
    return () => clearTimeout(timer);
  }, [playing, paused, reduced, stage]);
  return (
    <View style={{ alignItems: "center", gap: 16 }}>
      <PhoneProductScene
        stage={stage}
        playing={playing}
        motionPaused={paused}
        onStart={() => {
          setStage(1);
          setPlaying(true);
        }}
        onEnd={() => {
          setStage(3);
          setPlaying(false);
        }}
      />
      <SatinControl
        variant="primary"
        accessibilityRole="button"
        onPress={() => {
          if (stage === 0 || stage === 3) {
            setStage(1);
            setPlaying(true);
          } else if (reduced) setStage((s) => Math.min(3, s + 1));
          else setPlaying((p) => !p);
        }}
        style={{ paddingHorizontal: 20, paddingVertical: 12 }}
      >
        <Text>
          {stage === 0 || stage === 3
            ? "Start sample call"
            : reduced
              ? "Next sample stage"
              : playing
                ? "Pause sample call"
                : "Resume sample call"}
        </Text>
      </SatinControl>
    </View>
  );
}
const PROMOTED = new Set<string>([
  ROUTES.flowAgent,
  ROUTES.aiStudio,
  ROUTES.social,
  ROUTES.emailSms,
  ROUTES.ads,
  ROUTES.flowshop,
  ROUTES.websiteBuilder,
  ROUTES.videoStudio,
]);
function SceneContent({ kind }: { kind: string }) {
  const { t } = usePremiumDesign();
  const [channel, setChannel] = useState(kind);
  const [studio, setStudio] = useState(kind === "film" ? "video" : "image");
  const paused = usePublicMotionPaused();
  if (kind === "os") return <BusinessOSDemo />;
  if (kind === "automation") return <OrchestrationProductScene />;
  if (kind === "phone") return <PublicPhonePreview />;
  if (["FlowShop", "Websites & SEO", "ListSmartly"].includes(kind))
    return <CommerceProductScene active={kind} />;
  if (kind === "creative" || kind === "film")
    return (
      <View style={{ gap: 16 }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {["image", "video", "film", "voice"].map((k) => (
            <SatinControl
              key={k}
              variant="tab"
              selected={studio === k}
              accessibilityRole="button"
              accessibilityLabel={`Preview ${k} studio sample`}
              onPress={() => setStudio(k)}
              style={{ paddingHorizontal: 16, paddingVertical: 12 }}
            >
              <Text style={{ fontFamily: FONT_SANS, color: t.text }}>
                {k[0].toUpperCase() + k.slice(1)} Studio
              </Text>
            </SatinControl>
          ))}
        </View>
        <CreativeProductPreview
          kind={studio}
          art={
            studio === "image"
              ? "creative-bloom"
              : studio === "video"
                ? "video-velocity"
                : "film-gateway"
          }
          paused={paused}
        />
      </View>
    );
  return <CampaignProductScene channel={channel} onChannel={setChannel} />;
}
export function PublicCapabilityHero({ pathname }: { pathname: string }) {
  const scene = SCENES[pathname];
  if (!scene) return null;
  return (
    <View
      testID="public-capability-hero"
      style={{ width: "100%", minWidth: 0 }}
    >
      <SceneContent
        kind={pathname === ROUTES.product ? "automation" : scene.kind}
      />
    </View>
  );
}
export function PublicLegacyWorkspace({ children }: { children: ReactNode }) {
  const { s } = usePremiumDesign();
  return (
    <OpenSection>
      <View style={{ gap: 16 }}>
        <Heading level={2} style={s.h2}>
          Explore the sample workspace
        </Heading>
        <Text style={s.body}>
          Illustrative content and controls. No live work is executed.
        </Text>
        <View
          {...{ dataSet: { publicLegacyWorkspace: "true" } }}
          style={{ width: "100%", minWidth: 0 }}
        >
          {children}
        </View>
      </View>
    </OpenSection>
  );
}
export function PublicPageScene({ pathname }: { pathname: string }) {
  const scene = SCENES[pathname];
  const { s, l } = usePremiumDesign();
  if (!scene || PROMOTED.has(pathname)) return null;
  return (
    <View
      testID="public-route-showcase"
      style={{
        paddingHorizontal: l.gutter,
        paddingVertical: l.isPhone ? 32 : 64,
        gap: 24,
      }}
    >
      <View style={{ gap: 12, maxWidth: 760 }}>
        <Text style={s.label}>EXPLORE THE EXPERIENCE · DEMONSTRATION</Text>
        <Heading level={2} style={s.h2}>
          {scene.title}
        </Heading>
        <Text style={s.body}>{scene.note}</Text>
      </View>
      <View
        style={{
          alignSelf: "center",
          width: "100%",
          maxWidth: scene.kind === "os" ? 1500 : 900,
          gap: 16,
        }}
      >
        <SceneContent kind={scene.kind} />
      </View>
    </View>
  );
}
