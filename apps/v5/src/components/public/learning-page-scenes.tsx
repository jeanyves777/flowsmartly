/** Route-owned learning presentation. Sample controls never execute training workflows. */
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  cancelAnimation,
} from "react-native-reanimated";
import FontAwesome6 from "./font-awesome";
import { ResponsiveArt } from "./media";
import { Reveal, useReducedMotion, useSceneVisible } from "./motion";
import { PageShell } from "./page-shell";
import { breadcrumbJsonLd } from "./seo";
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
} from "./ui";
import { contactHref, goToRegister } from "@/lib/destinations";
import { hexToRgba, premiumTokens, type ThemeTokens } from "@/theme/tokens";
import { useLayout, type Layout } from "@/theme/use-responsive";
import { useTokens } from "@/theme/v5-theme-provider";

export type LearningPageKind =
  "overview" | "studio" | "live" | "center" | "analytics" | "fluency";
type Detail = { title: string; body: string; icon: string };
type Profile = {
  title: string;
  eyebrow: string;
  headline: string;
  body: string;
  path: string;
  sceneTitle: string;
  sceneNote: string;
  lead: string;
  leadBody: string;
  details: Detail[];
  features: Detail[];
  closing: string;
};
const PROFILES: Record<LearningPageKind, Profile> = {
  overview: {
    title: "FlowLearner",
    eyebrow: "FLOWLEARNER",
    headline: "Learning, with momentum.",
    body: "Train your team, sell courses and engage students. Bring AI-assisted lesson creation, live teaching, a branded learning center and training analytics into one connected workspace.",
    path: ROUTES.flowLearner,
    sceneTitle: "From an idea to a learning experience.",
    sceneNote: "Illustrative workspace. No training is created or published.",
    lead: "Build it. Teach it. Keep the learning going.",
    leadBody:
      "A training session is more than a deck. FlowLearner connects the preparation, the room, the learning experience and the evidence of what happened.",
    details: [
      {
        icon: "pen-ruler",
        title: "Training Studio",
        body: "Plan with AI, build lesson flows, create slides, draw live and enrich the lesson with media.",
      },
      {
        icon: "tower-broadcast",
        title: "Live Rooms",
        body: "Teach with live drawing, polls, chat, Q&A and recording in the same session.",
      },
      {
        icon: "book-open",
        title: "Learning Center",
        body: "Publish courses, follow learner progress and issue branded certificates.",
      },
      {
        icon: "chart-column",
        title: "Training Analytics",
        body: "Bring engagement, completion, outcomes and training revenue into view.",
      },
    ],
    features: [
      {
        icon: "people-group",
        title: "Train your team",
        body: "Connect onboarding, product knowledge, sales enablement and compliance training with a record of progress.",
      },
      {
        icon: "graduation-cap",
        title: "Share what you know",
        body: "Offer paid courses and bundles, live cohorts and branded certificates on completion.",
      },
      {
        icon: "chalkboard-user",
        title: "Bring people together",
        body: "Support schools, training centers, coaches, mentors, communities and memberships.",
      },
    ],
    closing: "Make your next training feel connected.",
  },
  studio: {
    title: "Training Studio",
    eyebrow: "FLOWLEARNER / TRAINING STUDIO",
    headline: "An idea becomes a lesson.",
    body: "Describe the topic, audience and time you have. FlowAgent drafts the agenda, slides, teaching moments and quizzes — ready for your wording, examples and review.",
    path: ROUTES.trainingStudio,
    sceneTitle: "Your teaching, taking shape.",
    sceneNote:
      "Interactive sample outline. Nothing is generated, saved or published.",
    lead: "Drafted with AI. Decided by you.",
    leadBody:
      "Keep control of the learning arc. Every slide, activity and quiz remains editable, and a section can be regenerated without disturbing the whole lesson.",
    details: [
      {
        icon: "list-check",
        title: "A considered lesson flow",
        body: "Move through hook, explanation, demonstration, live drawing, practice, summary and a check for understanding.",
      },
      {
        icon: "chalkboard",
        title: "A board, beyond a deck",
        body: "Use live drawing alongside slides, diagrams, text and shapes when the room needs a visual explanation.",
      },
      {
        icon: "circle-question",
        title: "Practice that shows understanding",
        body: "Add activities and quizzes to the lesson rather than leaving them in a separate tool.",
      },
      {
        icon: "photo-film",
        title: "Media with a purpose",
        body: "Bring images, video and voice into the lesson, then review the composition before teaching.",
      },
    ],
    features: [
      {
        icon: "layer-group",
        title: "Start from a template",
        body: "Adapt an existing training structure to the audience and the work they need to do.",
      },
      {
        icon: "users",
        title: "Build together",
        body: "Use comments and collaboration to keep the lesson connected to the people who know the subject.",
      },
      {
        icon: "clock-rotate-left",
        title: "Keep your versions",
        body: "Review version history and keep the current lesson in context as your material evolves.",
      },
    ],
    closing: "Build the lesson your audience needs.",
  },
  live: {
    title: "Live Room",
    eyebrow: "FLOWLEARNER / LIVE ROOM",
    headline: "A room that invites participation.",
    body: "Bring teaching and conversation together with video, a shared whiteboard, polls, chat, Q&A, breakout rooms and a replay that keeps the session useful.",
    path: ROUTES.liveRoom,
    sceneTitle: "More than a room full of viewers.",
    sceneNote:
      "Illustrative room activity. No live session or recording is started.",
    lead: "Make the room part of the lesson.",
    leadBody:
      "Move between explanation, questions, shared drawing and small-group work. The supporting tools stay close to the teaching rather than becoming another tab to manage.",
    details: [
      {
        icon: "comments",
        title: "Conversation in context",
        body: "Use chat, reactions, polls and questions to understand what the room is following.",
      },
      {
        icon: "chalkboard-user",
        title: "One whiteboard, many hands",
        body: "Draw and explain on a shared surface while the session stays together.",
      },
      {
        icon: "users-gear",
        title: "Co-hosts and moderation",
        body: "Set who can present, contribute and moderate rather than treating every participant the same.",
      },
      {
        icon: "people-arrows",
        title: "Smaller groups, same session",
        body: "Use breakout rooms for focused discussion and bring people back into the lesson.",
      },
    ],
    features: [
      {
        icon: "calendar-days",
        title: "Ready before the room opens",
        body: "Schedule the session, invite participants and check camera, microphone and slides in the green room.",
      },
      {
        icon: "circle-play",
        title: "The session outlives the hour",
        body: "Recording, chapters and replay make the teaching available again after the live conversation.",
      },
      {
        icon: "chart-column",
        title: "Understand participation",
        body: "Review attendance and engagement in Training Analytics after the room closes.",
      },
    ],
    closing: "Host a session people can take part in.",
  },
  center: {
    title: "Learning Center",
    eyebrow: "FLOWLEARNER / LEARNING CENTER",
    headline: "Give learning a place to live.",
    body: "Publish a branded learning experience for courses, cohorts and self-paced paths. Keep lessons, quizzes, progress, certificates and course access together.",
    path: ROUTES.learningCenter,
    sceneTitle: "The learning continues here.",
    sceneNote:
      "Sample courses, progress and certificate preview. No learner records are used.",
    lead: "An experience built around the learner.",
    leadBody:
      "From the next lesson to the record of completion, give people a clear place to return to — on the device they have with them.",
    details: [
      {
        icon: "route",
        title: "Different ways to learn",
        body: "Offer self-paced courses, scheduled cohorts and ordered learning paths with prerequisites.",
      },
      {
        icon: "circle-play",
        title: "A player made for learning",
        body: "Chapters, timestamped notes, searchable transcripts, captions, speed control and resume support keep the lesson approachable.",
      },
      {
        icon: "list-check",
        title: "Check understanding",
        body: "Use question types, pass marks, attempts, feedback and question pools to shape the assessment.",
      },
      {
        icon: "certificate",
        title: "Progress people can see",
        body: "Bring completion, learning milestones and branded certificates into the learner experience.",
      },
    ],
    features: [
      {
        icon: "bag-shopping",
        title: "Offer your training",
        body: "Present free, paid and subscription-based learning, with course access and commerce connected to FlowShop.",
      },
      {
        icon: "key",
        title: "The right people, in the right place",
        body: "Manage enrolment, team and role access rather than relying on an unstructured collection of links.",
      },
      {
        icon: "mobile-screen",
        title: "Continue on another screen",
        body: "A learner can return to the lesson and their progress from another supported device.",
      },
    ],
    closing: "Publish a learning experience worth returning to.",
  },
  analytics: {
    title: "Training Analytics",
    eyebrow: "FLOWLEARNER / TRAINING ANALYTICS",
    headline: "See what the learning changed.",
    body: "Bring attendance, completion, engagement, assessment, certificates and training revenue into one view across courses, cohorts and live sessions.",
    path: ROUTES.trainingAnalytics,
    sceneTitle: "From participation to perspective.",
    sceneNote:
      "All figures below are illustrative sample data, not live training results.",
    lead: "Follow the signals beyond attendance.",
    leadBody:
      "A seat in the room is the beginning. Understand where people continue, where they stop and what they know at the end.",
    details: [
      {
        icon: "users",
        title: "Who arrived",
        body: "Compare invitations and attendance for the session, cohort or course you are reviewing.",
      },
      {
        icon: "chart-line",
        title: "Where learning continues",
        body: "Read completion and engagement together to see where a lesson needs attention.",
      },
      {
        icon: "circle-check",
        title: "What they understood",
        body: "Bring assessment outcomes and difficult questions into the review of the training.",
      },
      {
        icon: "certificate",
        title: "Proof and outcomes",
        body: "Review certificates, course revenue and the business context of the training.",
      },
    ],
    features: [
      {
        icon: "filter",
        title: "The average is not the whole story",
        body: "Explore teams, cohorts, courses and sessions separately when an overall figure hides the people who need help.",
      },
      {
        icon: "file-export",
        title: "Share the evidence",
        body: "Export results and schedule reports so the review can continue with the right people.",
      },
      {
        icon: "diagram-project",
        title: "Connected sources",
        body: "Training Studio, Live Rooms and the Learning Center contribute their own activity to the same training picture.",
      },
    ],
    closing: "Turn the next review into a better next lesson.",
  },
  fluency: {
    title: "AI Fluency for Small Businesses",
    eyebrow: "AI FLUENCY",
    headline: "Build the judgment behind the tools.",
    body: "Learn what AI can and cannot do, practice on real business tasks and establish the governance that lets your team use it with confidence.",
    path: ROUTES.aiFluency,
    sceneTitle: "Understand. Apply. Govern. Grow.",
    sceneNote:
      "Illustrative learning path. Readiness reviews and resources use the existing contact flow.",
    lead: "Confidence comes from practice and judgment.",
    leadBody:
      "Bring AI foundations, agentic workflows, governance, privacy, responsible AI and business growth into a practical learning journey.",
    details: [
      {
        icon: "brain",
        title: "Understand the foundations",
        body: "Learn about models, prompts, limitations and verification before relying on an output.",
      },
      {
        icon: "diagram-project",
        title: "Apply it to work",
        body: "Practice agents, tools, approvals and human handoffs using business tasks and implementation playbooks.",
      },
      {
        icon: "shield-halved",
        title: "Govern with intention",
        body: "Set policies, permissions, risk tiers, accountability and safe data-handling expectations.",
      },
      {
        icon: "chart-line",
        title: "Measure and improve",
        body: "Connect learning with adoption, business impact and the evidence for what should scale.",
      },
    ],
    features: [
      {
        icon: "user-tie",
        title: "Leadership and owners",
        body: "Connect AI strategy, risk management and an AI-ready culture with the decisions you make.",
      },
      {
        icon: "bullhorn",
        title: "Marketing, sales and service",
        body: "Build confidence in content, audience insights, communications and customer-facing workflows.",
      },
      {
        icon: "gears",
        title: "Operations",
        body: "Practice process automation, data quality, integration and the work of scaling responsibly.",
      },
    ],
    closing: "Make AI fluency part of how your business works.",
  },
};
const AREAS = [
  {
    key: "studio" as const,
    label: "Training Studio",
    icon: "pen-ruler",
    path: ROUTES.trainingStudio,
  },
  {
    key: "live" as const,
    label: "Live Room",
    icon: "tower-broadcast",
    path: ROUTES.liveRoom,
  },
  {
    key: "center" as const,
    label: "Learning Center",
    icon: "book-open",
    path: ROUTES.learningCenter,
  },
  {
    key: "analytics" as const,
    label: "Training Analytics",
    icon: "chart-column",
    path: ROUTES.trainingAnalytics,
  },
];
const MOMENTS = [
  "Hook",
  "Explain",
  "Demonstrate",
  "Draw",
  "Practice",
  "Summary",
  "Check understanding",
];
const GOVERNANCE = [
  "AI acceptable-use policy template",
  "Risk assessment checklist",
  "Vendor evaluation guide",
  "Human approval framework",
];
const ART: Record<LearningPageKind, string> = {
  overview: "premium/learning-atlas",
  studio: "premium/creative-bloom",
  live: "premium/menu-character",
  center: "premium/film-gateway",
  analytics: "premium/os-flowing-satin",
  fluency: "premium/learning-atlas",
};
function useLearningStyles() {
  const t = useTokens(),
    l = useLayout();
  return { t, l, p: premiumTokens(t), s: useMemo(() => styles(t, l), [t, l]) };
}
function Icon({
  name,
  color,
  size = 18,
}: {
  name: string;
  color?: string;
  size?: number;
}) {
  const t = useTokens();
  return (
    <FontAwesome6
      name={name as never}
      size={size}
      color={color ?? t.brand}
      aria-hidden
    />
  );
}
function Tag({ children }: { children: string }) {
  const { s } = useLearningStyles();
  return (
    <View style={s.tag}>
      <Text style={s.tagText}>{children}</Text>
    </View>
  );
}
function StageButton({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { s } = useLearningStyles();
  return (
    <SatinControl
      variant="secondary"
      selected={selected}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Preview ${label}`}
      style={s.stageButton}
    >
      <Text style={s.stageText}>{label}</Text>
    </SatinControl>
  );
}
function Wave({ playing }: { playing: boolean }) {
  const { p } = useLearningStyles();
  const reduced = useReducedMotion();
  const ref = useRef<View>(null);
  const visible = useSceneVisible(ref);
  const v = useSharedValue(0);
  useEffect(() => {
    if (playing && !reduced && visible)
      v.value = withRepeat(
        withTiming(1, { duration: 1300, easing: Easing.inOut(Easing.sin) }),
        -1,
        true,
      );
    else cancelAnimation(v);
    return () => cancelAnimation(v);
  }, [playing, reduced, visible, v]);
  const a = useAnimatedStyle(() => ({
    transform: [
      { scaleY: playing && !reduced && visible ? 0.5 + v.value * 0.5 : 1 },
    ],
  }));
  return (
    <View
      ref={ref}
      role="img"
      accessibilityLabel="Illustrative voice activity"
      style={{ height: 36, flexDirection: "row", alignItems: "center", gap: 4 }}
    >
      {Array.from({ length: 21 }, (_, i) => (
        <Animated.View
          key={i}
          style={[
            {
              height: 8 + ((i * 13) % 29),
              width: 4,
              borderRadius: 3,
              backgroundColor:
                i % 3 === 0 ? p.signals.lavender : p.signals.turquoise,
            },
            a,
          ]}
        />
      ))}
    </View>
  );
}
function SceneHeader({ label }: { label: string }) {
  const { s } = useLearningStyles();
  return (
    <View style={s.windowHeader}>
      <View style={s.windowLights}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={s.windowDot} />
        ))}
      </View>
      <Text style={s.windowLabel}>{label}</Text>
      <Icon name="ellipsis" />
    </View>
  );
}

/** Each scene is real layout and local presentation state, never a rasterized screen. */
function LearningScene({ kind }: { kind: LearningPageKind }) {
  const { s, l, p, t } = useLearningStyles();
  const [selected, setSelected] = useState(0);
  const [playing, setPlaying] = useState(false);
  const reduced = useReducedMotion();
  const transition = useSharedValue(1);
  useEffect(() => {
    if (reduced) {
      transition.value = 1;
      return;
    }
    transition.value = 0.72;
    transition.value = withTiming(1, {
      duration: 360,
      easing: Easing.out(Easing.cubic),
    });
  }, [selected, reduced, transition]);
  const transitionStyle = useAnimatedStyle(() => ({
    opacity: transition.value,
    transform: [{ translateY: (1 - transition.value) * 12 }],
  }));
  if (kind === "analytics") {
    const sets = [
      [128, 142, 156, 149, 171, 184, 178],
      [62, 68, 72, 70, 79, 84, 90],
      [48, 55, 61, 58, 67, 72, 81],
    ];
    const values = sets[selected];
    const labels = ["Attendance", "Completion", "Engagement"];
    return (
      <View testID="learning-analytics-scene" style={s.window}>
        <SceneHeader label="TRAINING ANALYTICS · SAMPLE DATA" />
        <View style={s.scenePad}>
          <View style={s.chartHeadline}>
            <View>
              <Text style={s.sceneEyebrow}>THE TRAINING PICTURE</Text>
              <Text style={s.metric}>
                89.7<Text style={s.metricUnit}>%</Text>
              </Text>
              <Text style={s.sceneBody}>Sample completion rate</Text>
            </View>
            <View style={s.orbMini}>
              <ResponsiveArt
                name={ART.analytics}
                alt="Flowing blue and violet satin artwork"
                style={s.fill}
              />
            </View>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.tabs}
            role="group"
            accessibilityLabel="Choose sample training metric"
          >
            {labels.map((a, i) => (
              <StageButton
                key={a}
                label={a}
                selected={i === selected}
                onPress={() => setSelected(i)}
              />
            ))}
          </ScrollView>
          <Animated.View style={[s.barArea, transitionStyle]}>
            {values.map((v, i) => (
              <View key={i} style={s.barColumn}>
                <Text style={s.barValue}>
                  {v}
                  {selected ? "%" : ""}
                </Text>
                <View
                  style={[
                    s.bar,
                    {
                      height: 42 + v * 0.52,
                      backgroundColor: [
                        p.signals.turquoise,
                        p.signals.electric,
                        p.signals.lavender,
                        p.signals.emerald,
                        p.signals.champagne,
                        p.signals.amber,
                        p.signals.coral,
                      ][i],
                    },
                  ]}
                >
                  <View style={s.barTop} />
                </View>
                <Text style={s.barLabel}>
                  {["M", "T", "W", "T", "F", "S", "S"][i]}
                </Text>
              </View>
            ))}
          </Animated.View>
          <View style={s.insight}>
            <Icon name="wand-magic-sparkles" />
            <Text style={s.insightText}>
              Review participation alongside assessment and completion.
            </Text>
          </View>
        </View>
      </View>
    );
  }
  if (kind === "live")
    return (
      <View testID="learning-live-scene" style={s.window}>
        <SceneHeader label="ILLUSTRATIVE LIVE ROOM" />
        <View style={s.liveStage}>
          <ResponsiveArt
            name={ART.live}
            alt="Original virtual presenter artwork for the sample learning room"
            fit="contain"
            style={s.presenter}
          />
          <View style={s.liveTitle}>
            <Tag>Virtual presenter · Sample room</Tag>
            <Text style={s.liveHeadline}>
              A better question changes the room.
            </Text>
          </View>
          <View style={s.voice}>
            <Wave playing={playing} />
          </View>
        </View>
        <View style={s.scenePad}>
          <View style={s.compactBetween}>
            <Text style={s.sceneTitle}>
              {selected === 0
                ? "A conversation, not a broadcast."
                : "What would you try next?"}
            </Text>
            <SatinControl
              variant="icon"
              shape="circle"
              accessibilityRole="button"
              accessibilityLabel={
                playing
                  ? "Pause sample room activity"
                  : "Play sample room activity"
              }
              onPress={() => setPlaying((v) => !v)}
              style={s.play}
            >
              <Icon name={playing ? "pause" : "play"} />
            </SatinControl>
          </View>
          <View
            style={s.inlineTabs}
            role="group"
            accessibilityLabel="Choose sample live room activity"
          >
            <StageButton
              label="Q&A"
              selected={!selected}
              onPress={() => setSelected(0)}
            />
            <StageButton
              label="Poll"
              selected={!!selected}
              onPress={() => setSelected(1)}
            />
          </View>
          <View style={s.roomMessage}>
            <Icon name={selected ? "chart-bar" : "comments"} />
            <Text style={s.sceneBody}>
              {selected
                ? "Sample poll · Explore the example first, then discuss it together."
                : "Sample question · How would this apply to a conversation with a new customer?"}
            </Text>
          </View>
        </View>
      </View>
    );
  if (kind === "center")
    return (
      <View testID="learning-center-scene" style={s.window}>
        <SceneHeader label="YOUR LEARNING CENTER · SAMPLE CONTENT" />
        <View style={s.libraryCover}>
          <ResponsiveArt
            name={ART.center}
            alt="Original cinematic gateway artwork for a sample course"
            fit="cover"
            style={s.fill}
          />
          <View style={s.coverShade} />
          <View style={s.coverCopy}>
            <Tag>Sample learning path</Tag>
            <Text style={s.coverTitle}>
              {
                [
                  "Sales Training 101",
                  "Product Fundamentals",
                  "Compliance Basics",
                ][selected]
              }
            </Text>
            <Text style={s.coverSub}>
              A clear next lesson. Progress that stays with you.
            </Text>
          </View>
        </View>
        <View style={s.scenePad}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.tabs}
            role="group"
            accessibilityLabel="Choose sample course"
          >
            {["Sales", "Product", "Compliance"].map((a, i) => (
              <StageButton
                key={a}
                label={a}
                selected={selected === i}
                onPress={() => setSelected(i)}
              />
            ))}
          </ScrollView>
          <View style={s.progressTrack}>
            <View
              style={[s.progressFill, { width: `${[75, 40, 100][selected]}%` }]}
            />
          </View>
          <View style={s.compactBetween}>
            <Text style={s.sceneBody}>
              {[75, 40, 100][selected]}% complete · Sample progress
            </Text>
            <Icon name="certificate" color={p.signalInk.champagne} />
          </View>
        </View>
      </View>
    );
  const moments =
    kind === "fluency"
      ? ["Understand", "Apply", "Govern", "Grow"]
      : kind === "overview"
        ? ["Brief", "Build", "Teach", "Measure"]
        : MOMENTS;
  return (
    <View testID={`learning-${kind}-scene`} style={s.window}>
      <SceneHeader
        label={
          kind === "studio"
            ? "TRAINING STUDIO · SAMPLE LESSON"
            : kind === "fluency"
              ? "AI FLUENCY · SAMPLE PATH"
              : "FLOWLEARNER · ILLUSTRATIVE WORKSPACE"
        }
      />
      <View style={s.studioBody}>
        <View style={s.lessonArt}>
          <ResponsiveArt
            name={ART[kind]}
            alt={
              kind === "studio"
                ? "Original creative artwork in a sample lesson preview"
                : "Original dimensional intelligence artwork for the learning journey"
            }
            fit="contain"
            style={s.fill}
          />
          <View style={s.coverCopy}>
            <Tag>
              {kind === "fluency"
                ? "LEARN → PRACTICE → APPLY"
                : "YOUR NEXT LESSON"}
            </Tag>
            <Animated.Text style={[s.coverTitle, transitionStyle]}>
              {moments[selected]}
            </Animated.Text>
          </View>
        </View>
        <View style={s.lessonInspector}>
          <Text style={s.sceneEyebrow}>
            {kind === "fluency" ? "BUILD CONFIDENCE" : "LESSON FLOW"}
          </Text>
          <Text style={s.sceneTitle}>
            {kind === "studio"
              ? "Customer discovery"
              : kind === "fluency"
                ? "AI in everyday work"
                : "From a brief to a learning experience"}
          </Text>
          <ScrollView
            horizontal={l.isPhone}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={l.isPhone ? s.tabs : s.lessonRail}
            role="group"
            accessibilityLabel="Choose sample learning stage"
          >
            {moments.map((a, i) => (
              <StageButton
                key={a}
                label={a}
                selected={selected === i}
                onPress={() => setSelected(i)}
              />
            ))}
          </ScrollView>
        </View>
      </View>
      <View style={s.sceneFooter}>
        <Icon name="wand-magic-sparkles" />
        <Text style={s.insightText}>
          {kind === "studio"
            ? "Sample outline · Review and edit every teaching moment."
            : kind === "fluency"
              ? "Human judgment stays part of every step."
              : "Preparation, participation and progress — connected."}
        </Text>
      </View>
    </View>
  );
}
function FeatureStories({ items }: { items: Detail[] }) {
  const { s, p } = useLearningStyles();
  return (
    <View style={s.storyList}>
      {items.map((a, i) => (
        <Reveal key={a.title} delay={i * 70} style={s.storyRow}>
          <View
            style={[
              s.storyIcon,
              {
                backgroundColor: hexToRgba(
                  [
                    p.signals.electric,
                    p.signals.lavender,
                    p.signals.champagne,
                    p.signals.turquoise,
                  ][i % 4],
                  0.13,
                ),
              },
            ]}
          >
            <Icon
              name={a.icon}
              color={
                [
                  p.signalInk.electric,
                  p.signalInk.lavender,
                  p.signalInk.champagne,
                  p.signalInk.turquoise,
                ][i % 4]
              }
              size={22}
            />
          </View>
          <View style={s.storyText}>
            <Heading level={3} style={s.storyTitle}>
              {a.title}
            </Heading>
            <Text style={s.bodySmall}>{a.body}</Text>
          </View>
        </Reveal>
      ))}
    </View>
  );
}
function FluencyResources() {
  const { s } = useLearningStyles();
  const router = useRouter();
  return (
    <OpenSection>
      <View style={s.split}>
        <View style={s.copy}>
          <SectionLabel>PRACTICAL GOVERNANCE</SectionLabel>
          <Heading level={2} style={s.heading}>
            Turn good intentions into working guardrails.
          </Heading>
          <Text style={s.body}>
            Request the governance resources through the existing contact flow,
            or browse the guides. No document is presented as an instant
            download.
          </Text>
          <ButtonRow>
            <PrimaryButton
              label="Request a readiness review"
              onPress={() => router.push(contactHref("assessment") as never)}
            />
            <SecondaryButton
              label="Browse guides"
              onPress={() => router.push(ROUTES.guides as never)}
            />
          </ButtonRow>
        </View>
        <View style={s.resources}>
          {GOVERNANCE.map((a, i) => (
            <SatinControl
              key={a}
              variant="secondary"
              tone={i % 2 ? "champagne" : "silver"}
              accessibilityRole="button"
              accessibilityLabel={`Request the ${a}`}
              onPress={() =>
                router.push(contactHref("guide", { resource: a }) as never)
              }
              style={s.resource}
            >
              <Icon name="file-lines" />
              <Text style={s.resourceText}>{a}</Text>
              <Icon name="plus" size={14} />
            </SatinControl>
          ))}
        </View>
      </View>
    </OpenSection>
  );
}
export function LearningPage({ kind }: { kind: LearningPageKind }) {
  const { s, l, p } = useLearningStyles();
  const profile = PROFILES[kind];
  const router = useRouter();
  const [audience, setAudience] = useState(0);
  const related = AREAS.filter((a) => a.key !== kind);
  return (
    <PageShell
      title={profile.title}
      description={profile.body}
      cta={false}
      jsonLd={[
        breadcrumbJsonLd([
          { name: "Home", path: ROUTES.home },
          ...(kind === "fluency"
            ? []
            : [{ name: "Solutions", path: ROUTES.solutions }]),
          { name: profile.title, path: profile.path },
        ]),
      ]}
    >
      <OpenSection>
        <View testID={`learning-page-${kind}`} style={s.hero}>
          <Reveal style={s.heroCopy}>
            <SectionLabel>{profile.eyebrow}</SectionLabel>
            <Heading level={1} style={s.heroTitle}>
              {profile.headline}
            </Heading>
            <Text style={s.body}>{profile.body}</Text>
            <ButtonRow>
              <PrimaryButton
                label="Create account"
                full={l.isPhone}
                onPress={() => goToRegister()}
              />
              <SecondaryButton
                label={
                  kind === "fluency"
                    ? "Explore the guides"
                    : kind === "overview"
                      ? "Explore Training Studio"
                      : "Request a demo"
                }
                full={l.isPhone}
                onPress={() =>
                  router.push(
                    (kind === "fluency"
                      ? ROUTES.guides
                      : kind === "overview"
                        ? ROUTES.trainingStudio
                        : contactHref("demo")) as never,
                  )
                }
              />
            </ButtonRow>
            <Text style={s.disclaimer}>{profile.sceneNote}</Text>
          </Reveal>
          <Reveal delay={120} style={s.heroVisual}>
            <LearningScene kind={kind} />
          </Reveal>
        </View>
      </OpenSection>
      <Band tone={kind === "live" ? "violet" : "brand"} art="none">
        <View style={s.sectionHead}>
          <SectionLabel>
            {kind === "fluency"
              ? "A PRACTICAL LEARNING JOURNEY"
              : "BUILT FOR THE WHOLE EXPERIENCE"}
          </SectionLabel>
          <Heading level={2} style={s.heading}>
            {profile.lead}
          </Heading>
          <Text style={s.body}>{profile.leadBody}</Text>
        </View>
        <View style={s.narrative}>
          <View style={s.narrativeArt}>
            <ResponsiveArt
              name={
                kind === "live"
                  ? "premium/voice-studio-sculpture"
                  : kind === "analytics"
                    ? "premium/os-agent-orb"
                    : "premium/learning-atlas"
              }
              alt="Original dimensional artwork supporting the learning experience"
              style={s.fill}
            />
            <View style={s.artNote}>
              <Text style={s.artNoteTitle}>{profile.sceneTitle}</Text>
              <Text style={s.artNoteBody}>
                Connected to the lesson. Grounded in human review.
              </Text>
            </View>
          </View>
          <FeatureStories items={profile.details} />
        </View>
      </Band>
      <OpenSection>
        <View style={s.sectionHead}>
          <SectionLabel>
            {kind === "fluency"
              ? "LEARNING FOR EVERY ROLE"
              : kind === "analytics"
                ? "FROM A SIGNAL TO A DECISION"
                : "MADE TO FIT THE WORK"}
          </SectionLabel>
          <Heading level={2} style={s.heading}>
            {kind === "overview"
              ? "Knowledge has more than one audience."
              : kind === "fluency"
                ? "Make the learning relevant to the role."
                : kind === "analytics"
                  ? "A useful view invites a useful next question."
                  : "A learning experience beyond the lesson."}
          </Heading>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.audienceTabs}
          role="group"
          accessibilityLabel="Choose learning audience"
        >
          {profile.features.map((a, i) => (
            <StageButton
              key={a.title}
              label={a.title}
              selected={audience === i}
              onPress={() => setAudience(i)}
            />
          ))}
        </ScrollView>
        <View style={s.audienceStage}>
          <View style={s.audienceCopy}>
            <Icon
              name={profile.features[audience].icon}
              size={34}
              color={
                [
                  p.signalInk.electric,
                  p.signalInk.lavender,
                  p.signalInk.champagne,
                ][audience % 3]
              }
            />
            <Heading level={3} style={s.audienceTitle}>
              {profile.features[audience].title}
            </Heading>
            <Text style={s.body}>{profile.features[audience].body}</Text>
          </View>
          <View style={s.audienceSequence}>
            {[
              "Prepare the context",
              "Review the next step",
              "Keep progress connected",
            ].map((a, i) => (
              <View key={a} style={s.sequenceRow}>
                <View
                  style={[
                    s.sequenceDot,
                    {
                      backgroundColor: [
                        p.signals.electric,
                        p.signals.lavender,
                        p.signals.champagne,
                      ][i],
                    },
                  ]}
                />
                <Text style={s.sequenceLabel}>{a}</Text>
                <Icon
                  name={
                    i === 0
                      ? "file-lines"
                      : i === 1
                        ? "circle-check"
                        : "diagram-project"
                  }
                  color={p.signalInk.electric}
                />
              </View>
            ))}
          </View>
        </View>
        <ButtonRow>
          <SecondaryButton
            label={
              kind === "center"
                ? "Explore FlowShop"
                : kind === "analytics"
                  ? "Explore business analytics"
                  : "Explore the connected platform"
            }
            onPress={() =>
              router.push(
                (kind === "center"
                  ? ROUTES.flowshop
                  : kind === "analytics"
                    ? ROUTES.analytics
                    : ROUTES.product) as never,
              )
            }
          />
        </ButtonRow>
      </OpenSection>
      {kind === "fluency" ? (
        <FluencyResources />
      ) : (
        <Band tone="orange" art="none">
          <View style={s.sectionHead}>
            <SectionLabel>PART OF A CONNECTED WORKSPACE</SectionLabel>
            <Heading level={2} style={s.heading}>
              The next part is already connected.
            </Heading>
            <Text style={s.body}>
              Move between preparation, live participation, the learning
              experience and the evidence — without presenting an isolated tool
              as the whole solution.
            </Text>
          </View>
          <View style={s.related}>
            {related.map((a, i) => (
              <SatinControl
                key={a.key}
                variant="secondary"
                tone={i % 2 ? "champagne" : "silver"}
                accessibilityRole="button"
                accessibilityLabel={`Explore ${a.label}`}
                onPress={() => router.push(a.path as never)}
                style={s.relatedLink}
              >
                <Icon name={a.icon} size={24} />
                <View style={s.relatedText}>
                  <Text style={s.relatedTitle}>{a.label}</Text>
                  <Text style={s.bodySmall}>{PROFILES[a.key].sceneTitle}</Text>
                </View>
                <Icon name="chevron-right" size={14} />
              </SatinControl>
            ))}
          </View>
        </Band>
      )}
      <OpenSection>
        <View style={s.closing}>
          <View style={s.copy}>
            <SectionLabel>
              {kind === "fluency"
                ? "LEARN WITH INTENTION"
                : "YOUR NEXT LEARNING EXPERIENCE"}
            </SectionLabel>
            <Heading level={2} style={s.heading}>
              {profile.closing}
            </Heading>
            <Text style={s.body}>
              Explore the existing FlowSmartly workspace and keep the people
              responsible for the work in control.
            </Text>
          </View>
          <View style={s.closeActions}>
            <PrimaryButton
              label="Create account"
              full={l.isPhone}
              onPress={() => goToRegister()}
            />
            <SecondaryButton
              label={
                kind === "fluency" ? "Talk to the team" : "Explore FlowLearner"
              }
              full={l.isPhone}
              onPress={() =>
                router.push(
                  (kind === "fluency"
                    ? contactHref("sales", { about: "ai-fluency" })
                    : ROUTES.flowLearner) as never,
                )
              }
            />
          </View>
        </View>
      </OpenSection>
    </PageShell>
  );
}
export function LearningNotFound() {
  const { s, l, p } = useLearningStyles();
  const router = useRouter();
  const destinations = [
    [
      "Product",
      ROUTES.product,
      "Explore the connected platform",
      "layer-group",
    ],
    ["Pricing", ROUTES.pricing, "See plans and their included credits", "tag"],
    [
      "FlowAgent",
      ROUTES.flowAgent,
      "Meet your business coordinator",
      "wand-magic-sparkles",
    ],
    [
      "FlowLearner",
      ROUTES.flowLearner,
      "Explore connected learning",
      "graduation-cap",
    ],
    [
      "Help Center",
      ROUTES.helpCenter,
      "Find step-by-step guidance",
      "circle-question",
    ],
    ["Contact", ROUTES.contact, "Talk to the team", "envelope"],
  ];
  return (
    <PageShell
      title="Page not found"
      description="That page moved, or never existed. Find the way back to FlowSmartly."
      noIndex
      cta={false}
      jsonLd={[breadcrumbJsonLd([{ name: "Home", path: ROUTES.home }])]}
    >
      <OpenSection>
        <View style={s.hero}>
          <View style={s.heroCopy}>
            <SectionLabel>PAGE NOT FOUND</SectionLabel>
            <Text
              style={[s.errorCode, { color: p.signalInk.lavender }]}
              aria-hidden
            >
              404
            </Text>
            <Heading level={1} style={s.heroTitle}>
              A different way forward.
            </Heading>
            <Text style={s.body}>
              This page moved, or never existed. The link may be out of date, or
              the address may have a typo. Nothing is broken on your side.
            </Text>
            <ButtonRow>
              <PrimaryButton
                label="Back to home"
                full={l.isPhone}
                onPress={() => router.push(ROUTES.home as never)}
              />
              <SecondaryButton
                label="Search the help center"
                full={l.isPhone}
                onPress={() => router.push(ROUTES.helpCenter as never)}
              />
            </ButtonRow>
          </View>
          <View style={s.errorArt}>
            <ResponsiveArt
              name="premium/film-gateway"
              alt="Original dimensional gateway artwork"
              style={s.fill}
            />
            <View style={s.artNote}>
              <Text style={s.artNoteTitle}>Your next move is still here.</Text>
              <Text style={s.artNoteBody}>
                Choose a destination below to keep exploring.
              </Text>
            </View>
          </View>
        </View>
      </OpenSection>
      <Band tone="violet" art="none">
        <View style={s.sectionHead}>
          <Heading level={2} style={s.heading}>
            Find your way back.
          </Heading>
          <Text style={s.body}>
            Start with the product, explore learning, or get a hand from the
            team.
          </Text>
        </View>
        <View style={s.related}>
          {destinations.map(([name, href, body, icon]) => (
            <SatinControl
              key={href}
              variant="secondary"
              tone="silver"
              accessibilityRole="button"
              accessibilityLabel={`Open ${name}`}
              onPress={() => router.push(href as never)}
              style={s.relatedLink}
            >
              <Icon name={icon} size={24} />
              <View style={s.relatedText}>
                <Text style={s.relatedTitle}>{name}</Text>
                <Text style={s.bodySmall}>{body}</Text>
              </View>
              <Icon name="chevron-right" size={14} />
            </SatinControl>
          ))}
        </View>
      </Band>
    </PageShell>
  );
}
function styles(t: ThemeTokens, l: Layout) {
  const p = premiumTokens(t);
  return StyleSheet.create({
    hero: {
      flexDirection: l.isStacked ? "column" : "row",
      gap: l.isPhone ? 32 : 52,
      alignItems: "center",
    },
    heroCopy: {
      width: l.isStacked ? "100%" : undefined,
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: l.isStacked ? "auto" : 0,
      minWidth: 0,
      gap: 24,
    },
    heroVisual: {
      width: l.isStacked ? "100%" : undefined,
      flexGrow: 1.15,
      flexShrink: 1,
      flexBasis: l.isStacked ? "auto" : 0,
      minWidth: 0,
    },
    heroTitle: {
      fontFamily: FONT_SANS,
      fontWeight: "800",
      fontSize: l.isPhone ? 44 : l.isTablet ? 62 : 76,
      lineHeight: l.isPhone ? 49 : l.isTablet ? 68 : 82,
      letterSpacing: l.isPhone ? -2 : -3.5,
      color: t.text,
    },
    body: {
      fontFamily: FONT_SANS,
      fontSize: l.isPhone ? 18 : 20,
      lineHeight: l.isPhone ? 29 : 32,
      color: t.textMuted,
      maxWidth: 760,
    },
    bodySmall: {
      fontFamily: FONT_SANS,
      fontSize: 16,
      lineHeight: 25,
      color: t.textMuted,
    },
    disclaimer: {
      fontFamily: FONT_SANS,
      fontSize: 13,
      lineHeight: 21,
      color: t.textSubtle,
    },
    heading: {
      fontFamily: FONT_SANS,
      fontWeight: "700",
      fontSize: l.isPhone ? 34 : 52,
      lineHeight: l.isPhone ? 41 : 60,
      letterSpacing: l.isPhone ? -1.5 : -2.3,
      color: t.text,
      maxWidth: 980,
    },
    sectionHead: { gap: 18, maxWidth: 1000, marginBottom: l.isPhone ? 30 : 44 },
    split: {
      flexDirection: l.isStacked ? "column" : "row",
      gap: 44,
      alignItems: "center",
    },
    copy: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: l.isStacked ? "auto" : 0,
      minWidth: 0,
      gap: 22,
      width: l.isStacked ? "100%" : undefined,
    },
    window: {
      width: "100%",
      borderWidth: 1,
      borderColor: hexToRgba(p.signals.lavender, 0.28),
      borderRadius: 28,
      overflow: "hidden",
      backgroundColor: hexToRgba(t.surface, 0.84),
      shadowColor: t.shadowColor,
      shadowOpacity: 0.14,
      shadowRadius: 30,
      shadowOffset: { width: 0, height: 14 },
    },
    windowHeader: {
      paddingHorizontal: 18,
      paddingVertical: 16,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      borderBottomWidth: 1,
      borderBottomColor: t.border,
    },
    windowLights: { flexDirection: "row", gap: 5 },
    windowDot: {
      height: 6,
      width: 6,
      borderRadius: 4,
      backgroundColor: hexToRgba(t.text, 0.24),
    },
    windowLabel: {
      fontFamily: FONT_SANS,
      fontSize: 11,
      lineHeight: 17,
      letterSpacing: 1.1,
      fontWeight: "700",
      color: t.textMuted,
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 0,
    },
    scenePad: { padding: l.isPhone ? 18 : 26, gap: 18 },
    sceneEyebrow: {
      fontFamily: FONT_SANS,
      fontSize: 11,
      lineHeight: 17,
      letterSpacing: 1.4,
      fontWeight: "700",
      color: p.signalInk.electric,
    },
    sceneTitle: {
      fontFamily: FONT_SANS,
      fontSize: l.isPhone ? 21 : 25,
      lineHeight: l.isPhone ? 28 : 32,
      fontWeight: "700",
      letterSpacing: -0.7,
      color: t.text,
      flexShrink: 1,
    },
    sceneBody: {
      fontFamily: FONT_SANS,
      fontSize: 14,
      lineHeight: 22,
      color: t.textMuted,
      flexShrink: 1,
    },
    tabs: { gap: 8, alignItems: "center", paddingVertical: 3 },
    inlineTabs: { gap: 8, flexDirection: "row" },
    stageButton: {
      paddingHorizontal: 14,
      paddingVertical: 11,
      minHeight: 44,
      justifyContent: "center",
      alignSelf: "flex-start",
    },
    stageText: {
      fontFamily: FONT_SANS,
      fontSize: 13,
      lineHeight: 20,
      fontWeight: "600",
      color: t.text,
    },
    studioBody: { flexDirection: l.isPhone ? "column" : "row" },
    lessonArt: {
      width: l.isPhone ? "100%" : "55%",
      height: l.isPhone ? 270 : 430,
      overflow: "hidden",
      position: "relative",
      backgroundColor: p.navy,
    },
    fill: { position: "absolute", inset: 0, width: "100%", height: "100%" },
    lessonInspector: {
      width: l.isPhone ? "100%" : "45%",
      padding: 18,
      gap: 15,
    },
    lessonRail: { gap: 8 },
    sceneFooter: {
      padding: 18,
      borderTopWidth: 1,
      borderTopColor: t.border,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    insightText: {
      fontFamily: FONT_SANS,
      fontSize: 13,
      lineHeight: 21,
      color: t.textMuted,
      flexShrink: 1,
    },
    tag: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      alignSelf: "flex-start",
      backgroundColor: hexToRgba(p.navy, 0.72),
      borderRadius: 9,
      borderWidth: 1,
      borderColor: hexToRgba(p.buttonInk, 0.24),
    },
    tagText: {
      fontFamily: FONT_SANS,
      fontSize: 11,
      lineHeight: 16,
      color: p.buttonInk,
      fontWeight: "600",
    },
    coverCopy: {
      position: "absolute",
      left: 20,
      right: 20,
      bottom: 24,
      gap: 14,
    },
    coverTitle: {
      fontFamily: FONT_SANS,
      fontSize: l.isPhone ? 32 : 39,
      lineHeight: l.isPhone ? 38 : 45,
      fontWeight: "700",
      letterSpacing: -1.3,
      color: p.buttonInk,
    },
    coverSub: {
      fontFamily: FONT_SANS,
      fontSize: 14,
      lineHeight: 23,
      color: p.buttonInk,
    },
    coverShade: {
      position: "absolute",
      inset: 0,
      backgroundColor: hexToRgba(p.navy, 0.25),
    },
    libraryCover: {
      height: l.isPhone ? 300 : 370,
      position: "relative",
      overflow: "hidden",
      backgroundColor: p.navy,
    },
    progressTrack: {
      height: 7,
      borderRadius: 6,
      overflow: "hidden",
      backgroundColor: t.surfaceMuted,
    },
    progressFill: {
      height: "100%",
      backgroundColor: p.signals.turquoise,
      borderRadius: 6,
    },
    compactBetween: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 18,
    },
    liveStage: {
      height: l.isPhone ? 350 : 400,
      backgroundColor: p.navy,
      position: "relative",
      overflow: "hidden",
    },
    presenter: {
      position: "absolute",
      width: "65%",
      height: "100%",
      right: -10,
      bottom: 0,
    },
    liveTitle: {
      position: "absolute",
      left: 22,
      top: 24,
      right: "32%",
      gap: 20,
    },
    liveHeadline: {
      fontFamily: FONT_SANS,
      fontSize: l.isPhone ? 27 : 36,
      lineHeight: l.isPhone ? 33 : 43,
      letterSpacing: -1,
      color: p.buttonInk,
      fontWeight: "700",
    },
    voice: { position: "absolute", left: 22, bottom: 24 },
    play: {
      width: 44,
      height: 44,
      alignItems: "center",
      justifyContent: "center",
    },
    roomMessage: {
      padding: 16,
      borderRadius: 14,
      backgroundColor: hexToRgba(p.signals.lavender, 0.09),
      borderWidth: 1,
      borderColor: hexToRgba(p.signals.lavender, 0.22),
      gap: 12,
      flexDirection: "row",
      alignItems: "center",
    },
    chartHeadline: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    metric: {
      fontFamily: FONT_SANS,
      fontSize: 54,
      lineHeight: 64,
      letterSpacing: -2,
      fontWeight: "700",
      color: t.text,
    },
    metricUnit: { fontSize: 28 },
    orbMini: {
      width: 120,
      height: 120,
      position: "relative",
      overflow: "hidden",
      borderRadius: 24,
    },
    barArea: {
      height: 215,
      flexDirection: "row",
      alignItems: "flex-end",
      justifyContent: "space-between",
      gap: 8,
      paddingTop: 12,
    },
    barColumn: {
      alignItems: "center",
      gap: 8,
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: 0,
    },
    bar: {
      width: l.isPhone ? 22 : 32,
      borderRadius: 8,
      position: "relative",
      shadowColor: t.shadowColor,
      shadowRadius: 8,
      shadowOpacity: 0.18,
      shadowOffset: { width: 0, height: 4 },
    },
    barTop: {
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      height: 10,
      borderRadius: 8,
      backgroundColor: hexToRgba(p.buttonInk, 0.32),
    },
    barValue: {
      fontFamily: FONT_SANS,
      fontSize: 11,
      lineHeight: 16,
      fontWeight: "700",
      color: t.text,
    },
    barLabel: { fontFamily: FONT_SANS, fontSize: 11, color: t.textSubtle },
    insight: {
      padding: 14,
      borderWidth: 1,
      borderColor: hexToRgba(p.signals.lavender, 0.2),
      borderRadius: 13,
      gap: 12,
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: hexToRgba(p.signals.lavender, 0.06),
    },
    narrative: {
      flexDirection: l.isStacked ? "column" : "row",
      gap: l.isPhone ? 34 : 64,
      alignItems: "center",
    },
    narrativeArt: {
      width: l.isStacked ? "100%" : "43%",
      height: l.isPhone ? 350 : 530,
      position: "relative",
      overflow: "hidden",
      borderRadius: 30,
      backgroundColor: p.navy,
    },
    artNote: {
      position: "absolute",
      left: 22,
      right: 22,
      bottom: 22,
      padding: 20,
      gap: 10,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: hexToRgba(p.buttonInk, 0.17),
      backgroundColor: hexToRgba(p.navy, 0.8),
    },
    artNoteTitle: {
      fontFamily: FONT_SANS,
      fontSize: 22,
      lineHeight: 29,
      fontWeight: "700",
      color: p.buttonInk,
      letterSpacing: -0.5,
    },
    artNoteBody: {
      fontFamily: FONT_SANS,
      fontSize: 14,
      lineHeight: 22,
      color: p.lavender,
    },
    storyList: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: l.isStacked ? "auto" : 0,
      minWidth: 0,
      width: l.isStacked ? "100%" : undefined,
    },
    storyRow: {
      flexDirection: "row",
      gap: 20,
      paddingVertical: 24,
      borderBottomWidth: 1,
      borderBottomColor: t.border,
    },
    storyIcon: {
      width: 48,
      height: 48,
      borderRadius: 15,
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    },
    storyText: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: 0,
      gap: 9,
    },
    storyTitle: {
      fontFamily: FONT_SANS,
      fontSize: 23,
      lineHeight: 30,
      letterSpacing: -0.6,
      fontWeight: "700",
      color: t.text,
    },
    audienceTabs: { gap: 10, paddingVertical: 4 },
    audienceStage: {
      marginTop: 24,
      padding: l.isPhone ? 24 : 42,
      borderWidth: 1,
      borderColor: hexToRgba(p.signals.lavender, 0.24),
      borderRadius: 28,
      backgroundColor: hexToRgba(t.surface, 0.68),
      flexDirection: l.isStacked ? "column" : "row",
      gap: 38,
    },
    audienceCopy: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: l.isStacked ? "auto" : 0,
      minWidth: 0,
      gap: 18,
    },
    audienceTitle: {
      fontFamily: FONT_SANS,
      fontSize: l.isPhone ? 29 : 42,
      lineHeight: l.isPhone ? 36 : 49,
      letterSpacing: -1.3,
      fontWeight: "700",
      color: t.text,
    },
    audienceSequence: {
      width: l.isStacked ? "100%" : "39%",
      gap: 14,
      justifyContent: "center",
    },
    sequenceRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      borderWidth: 1,
      borderColor: t.border,
      borderRadius: 15,
      padding: 18,
      backgroundColor: hexToRgba(t.surface, 0.7),
    },
    sequenceDot: { width: 8, height: 8, borderRadius: 5 },
    sequenceLabel: {
      fontFamily: FONT_SANS,
      fontSize: 14,
      lineHeight: 22,
      color: t.text,
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: 0,
    },
    related: { gap: 14, flexDirection: "row", flexWrap: "wrap" },
    relatedLink: {
      width: l.isStacked ? "100%" : undefined,
      flexGrow: l.isStacked ? 0 : 1,
      flexShrink: 1,
      flexBasis: l.isStacked ? "auto" : 0,
      minWidth: 0,
      padding: 24,
      gap: 18,
      flexDirection: "row",
      alignItems: "center",
      minHeight: 110,
    },
    relatedText: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: 0,
      gap: 8,
    },
    relatedTitle: {
      fontFamily: FONT_SANS,
      fontSize: 21,
      lineHeight: 28,
      fontWeight: "700",
      letterSpacing: -0.5,
      color: t.text,
    },
    resources: { width: l.isStacked ? "100%" : "47%", gap: 14 },
    resource: {
      padding: 20,
      gap: 15,
      flexDirection: "row",
      alignItems: "center",
      minHeight: 78,
    },
    resourceText: {
      fontFamily: FONT_SANS,
      fontSize: 16,
      lineHeight: 25,
      color: t.text,
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: 0,
    },
    closing: {
      paddingVertical: 18,
      flexDirection: l.isStacked ? "column" : "row",
      gap: 36,
      alignItems: l.isStacked ? "stretch" : "center",
    },
    closeActions: { gap: 14, alignItems: l.isPhone ? "stretch" : "flex-start" },
    errorCode: {
      fontFamily: FONT_SANS,
      fontSize: l.isPhone ? 74 : 110,
      lineHeight: l.isPhone ? 82 : 120,
      fontWeight: "800",
      letterSpacing: -6,
    },
    errorArt: {
      width: l.isStacked ? "100%" : "48%",
      height: l.isPhone ? 390 : 550,
      position: "relative",
      overflow: "hidden",
      borderRadius: 30,
      backgroundColor: p.navy,
    },
  });
}
