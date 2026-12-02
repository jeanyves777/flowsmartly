import { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, {
  Defs,
  Circle,
  LinearGradient as SvgGradient,
  Path,
  Stop,
} from 'react-native-svg';
import FontAwesome6 from './font-awesome';
import {
  Heading,
  FONT_SANS,
  PrimaryButton,
  SecondaryButton,
  useTypeScale,
} from './ui';
import { Reveal, useReducedMotion, useClientHydrated } from './motion';
import { ConnectorSurface, Connectors, useConnectorField } from './connectors';
import { useTokens } from '@/theme/v5-theme-provider';
import { hexToRgba, premiumTokens } from '@/theme/tokens';
import { useLayout } from '@/theme/use-responsive';

/** Presentation only. All values and campaign results below are fictional sample data. */
const ACTIVITIES = [
  {
    label: 'Overview',
    revenue: '$24,860',
    reach: '128.4K',
    customers: '1,248',
    insight: 'Your spring collection campaign is ready for review.',
    points:
      'M0 132 C35 140 35 90 70 105 S115 65 145 78 S185 100 215 56 S260 80 290 36 S335 50 370 14 S415 28 450 5',
  },
  {
    label: 'Campaigns',
    revenue: '$8,420',
    reach: '42.8K',
    customers: '386',
    insight: 'Email and social drafts are prepared. Review before publishing.',
    points:
      'M0 145 C30 125 45 140 70 108 S115 128 145 84 S190 110 215 65 S260 84 290 52 S340 70 370 30 S410 42 450 12',
  },
  {
    label: 'Customers',
    revenue: '$16,440',
    reach: '85.6K',
    customers: '862',
    insight: '12 sample follow-ups are waiting for your review.',
    points:
      'M0 140 C35 115 40 142 70 110 S105 115 145 90 S180 98 215 63 S260 75 290 50 S330 60 370 28 S415 30 450 8',
  },
];
const STAGES = [
  {
    icon: 'bullseye',
    name: 'Set the goal',
    title: 'One goal. A coordinated plan.',
    body: '“Prepare a spring collection launch for my shop.”',
    detail:
      'FlowAgent turns your brief into a proposed campaign using your Brand Identity and enabled capabilities.',
    result: 'Campaign brief',
    items: [
      'Spring collection launch',
      'Audience and channel proposal',
      'Brand Identity applied',
    ],
  },
  {
    icon: 'wand-magic-sparkles',
    name: 'Create',
    title: 'Creative that belongs to your brand.',
    body: 'A campaign comes into focus.',
    detail:
      'Image Studio and the creative tools prepare visuals and copy for your review.',
    result: 'Creative prepared',
    items: [
      'Product image concept',
      'Social captions drafted',
      'Campaign copy prepared',
    ],
  },
  {
    icon: 'layer-group',
    name: 'Coordinate',
    title: 'Every channel, working together.',
    body: 'The right message. In the right place.',
    detail:
      'Prepare social posts, email and SMS drafts. Check audience eligibility, recorded consent and channel requirements.',
    result: 'Channel drafts',
    items: [
      'Social post preview',
      'Email campaign preview',
      'SMS draft · consent check required',
    ],
  },
  {
    icon: 'circle-check',
    name: 'Review',
    title: 'Your business. Your final say.',
    body: 'Review the work before it goes out.',
    detail:
      'Inspect the prepared content and proposed actions. Workspace permissions and approval rules still apply.',
    result: 'Review queue',
    items: [
      'Preview creative and copy',
      'Review audience and schedule',
      'Approve permitted actions',
    ],
  },
  {
    icon: 'paper-plane',
    name: 'Publish',
    title: 'From an idea to an outcome.',
    body: 'Publish through supported connections.',
    detail:
      'After approval, permitted actions run through connected platforms. This demonstration only simulates that step.',
    result: 'Simulated publication',
    items: ['Social · simulated', 'Email · simulated', 'SMS · simulated'],
  },
];
function usePremiumStyles() {
  const t = useTokens();
  const l = useLayout();
  const ty = useTypeScale();
  const p = premiumTokens(t);
  return useMemo(() => {
    const row = {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
    };
    const glass = {
      backgroundColor: p.glass,
      borderWidth: 1,
      borderColor: p.line,
      borderRadius: 20,
    };
    return StyleSheet.create({
      section: {
        paddingHorizontal: l.gutter + (l.isPhone ? 6 : 24),
        paddingVertical: l.sectionSpace,
        gap: 28,
      },
      hero: {
        paddingTop: l.isPhone ? 46 : 44,
        paddingBottom: 0,
        alignItems: 'center',
        gap: 20,
      },
      eyebrow: {
        ...row,
        gap: 9,
        alignSelf: 'center',
        borderWidth: 1,
        borderColor: p.line,
        borderRadius: 30,
        paddingHorizontal: 15,
        paddingVertical: 9,
        backgroundColor: p.glass,
      },
      eyebrowText: {
        ...ty.caption,
        color: t.text,
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 1.3,
      },
      title: {
        ...ty.display,
        fontSize: l.isPhone ? 43 : l.isTablet ? 60 : 68,
        lineHeight: l.isPhone ? 49 : l.isTablet ? 68 : 76,
        letterSpacing: -2.8,
        textAlign: 'center',
        maxWidth: 1050,
        fontWeight: '800',
      },
      accent: { color: p.accent },
      intro: { ...ty.body, textAlign: 'center', maxWidth: 660 },
      note: { ...ty.caption, textAlign: 'center' },
      label: {
        ...ty.caption,
        color: p.accent,
        fontWeight: '700',
        letterSpacing: 1.6,
        fontSize: 12,
      },
      h2: {
        ...ty.h1,
        fontSize: l.isPhone ? 33 : 48,
        lineHeight: l.isPhone ? 40 : 57,
        letterSpacing: -1.8,
        maxWidth: 760,
      },
      body: { ...ty.body, maxWidth: 640 },
      bodySmall: { ...ty.bodySm },
      text: { ...ty.caption, color: t.text },
      muted: { ...ty.caption, color: t.textMuted },
      tiny: { ...ty.caption, fontSize: 12, color: t.textMuted },
      row: { ...row, gap: 12, flexWrap: 'wrap' },
      badge: {
        ...row,
        gap: 7,
        borderRadius: 30,
        paddingHorizontal: 10,
        paddingVertical: 6,
        backgroundColor: p.soft,
      },
      dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: p.accent },
      dashboard: {
        ...glass,
        marginTop: 22,
        width: '100%',
        maxWidth: 1240,
        overflow: 'hidden',
        boxShadow: `0 30px 100px ${p.shadow}`,
      } as ViewStyle,
      dashBar: {
        ...row,
        justifyContent: 'space-between',
        paddingHorizontal: l.isPhone ? 16 : 25,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderColor: p.line,
        gap: 12,
        flexWrap: 'wrap',
      },
      dashTitle: { ...ty.caption, color: t.text, fontWeight: '700' },
      dashBody: { flexDirection: 'row' },
      side: {
        width: 170,
        padding: 20,
        gap: 14,
        borderRightWidth: 1,
        borderColor: p.line,
      },
      sideItem: { ...row, gap: 10, paddingVertical: 9 },
      dashMain: {
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 'auto',
        minWidth: 0,
        padding: l.isPhone ? 14 : 24,
        gap: 20,
      },
      between: {
        ...row,
        justifyContent: 'space-between',
        gap: 12,
        flexWrap: 'wrap',
      },
      tabRow: {
        ...row,
        gap: 4,
        padding: 4,
        borderRadius: 12,
        backgroundColor: p.soft,
        alignSelf: 'flex-start',
      },
      tab: {
        minHeight: 44,
        justifyContent: 'center',
        paddingHorizontal: l.isPhone ? 12 : 16,
        borderRadius: 9,
      },
      tabActive: {
        backgroundColor: t.surfaceRaised,
        boxShadow: `0 2px 8px ${p.shadow}`,
      } as ViewStyle,
      metrics: { flexDirection: l.isPhone ? 'column' : 'row', gap: 12 },
      metric: {
        ...glass,
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: l.isStacked ? 'auto' : 0,
        padding: 18,
        gap: 7,
        borderRadius: 14,
      },
      metricValue: {
        ...ty.h2,
        fontSize: 30,
        lineHeight: 39,
        fontWeight: '700',
        letterSpacing: -1.2,
      },
      delta: { ...ty.caption, color: p.accent, fontSize: 12 },
      panels: { flexDirection: l.isStacked ? 'column' : 'row', gap: 14 },
      chart: {
        ...glass,
        padding: 20,
        flexGrow: 1.55,
        flexShrink: 1,
        flexBasis: l.isStacked ? 'auto' : 0,
        gap: 15,
        minWidth: 0,
        borderRadius: 14,
      },
      chartValue: { ...ty.h3, color: t.text },
      chartArea: { height: l.isPhone ? 150 : 175, width: '100%' },
      axis: { ...row, justifyContent: 'space-between' },
      mix: {
        ...glass,
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: l.isStacked ? 'auto' : 0,
        minWidth: 0,
        padding: 20,
        borderRadius: 14,
        gap: 16,
      },
      doughnutRow: { ...row, gap: 20, justifyContent: 'space-around' },
      doughnut: {
        width: 124,
        height: 124,
        borderRadius: 62,
        borderWidth: 21,
        borderColor: p.accent,
        borderRightColor: t.violet,
        borderBottomColor: t.orange,
        transform: [{ rotateX: '22deg' }, { rotateZ: '-28deg' }],
        boxShadow: `0 8px 0 ${p.ringShadow}, 0 18px 25px ${p.shadow}`,
        alignItems: 'center',
        justifyContent: 'center',
      } as ViewStyle,
      insight: {
        ...row,
        padding: 14,
        gap: 12,
        borderRadius: 12,
        backgroundColor: p.soft,
        borderWidth: 1,
        borderColor: p.line,
      },
      orb: {
        width: 42,
        height: 42,
        borderRadius: 21,
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: `0 0 28px ${hexToRgba(t.violet, 0.35)}`,
      } as ViewStyle,
      platforms: {
        ...row,
        justifyContent: 'center',
        gap: l.isPhone ? 18 : 38,
        flexWrap: 'wrap',
        paddingVertical: 22,
      },
      platform: { ...row, gap: 9 },
      sectionHead: { gap: 15 },
      split: {
        flexDirection: l.isStacked ? 'column' : 'row',
        gap: 40,
        alignItems: 'stretch',
      },
      copy: {
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: l.isStacked ? 'auto' : 0,
        minWidth: 0,
        gap: 20,
        justifyContent: 'center',
      },
      demo: {
        ...glass,
        flexGrow: 1.2,
        flexShrink: 1,
        flexBasis: l.isStacked ? 'auto' : 0,
        minWidth: 0,
        padding: l.isPhone ? 20 : 30,
        gap: 22,
      },
      stepRow: { flexDirection: l.isPhone ? 'column' : 'row', gap: 24 },
      step: {
        ...glass,
        minHeight: 64,
        padding: 12,
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: l.isStacked ? 'auto' : 0,
        gap: 9,
        borderRadius: 13,
        flexDirection: l.isPhone ? 'row' : 'column',
        alignItems: l.isPhone ? 'center' : 'flex-start',
        justifyContent: 'center',
      },
      stepActive: { borderColor: p.accent, backgroundColor: p.soft },
      result: {
        backgroundColor: t.surfaceRaised,
        padding: 20,
        borderRadius: 15,
        gap: 15,
        borderWidth: 1,
        borderColor: p.line,
      },
      resultItem: { ...row, gap: 10 },
      progress: {
        height: 3,
        backgroundColor: p.line,
        overflow: 'hidden',
        borderRadius: 4,
      },
      bento: { flexDirection: l.isStacked ? 'column' : 'row', gap: 20 },
      bentoCard: {
        ...glass,
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: l.isStacked ? 'auto' : 0,
        minWidth: 0,
        overflow: 'hidden',
      },
      bentoCopy: { flexGrow: 1, padding: l.isPhone ? 22 : 30, gap: 14 },
      bentoVisual: {
        height: 220,
        padding: 22,
        gap: 14,
        justifyContent: 'center',
        backgroundColor: p.soft,
      },
      asset: { width: '100%', height: 220 },
      chips: { ...row, gap: 8 },
      chip: {
        ...ty.caption,
        fontSize: 12,
        color: t.textMuted,
        backgroundColor: p.soft,
        paddingHorizontal: 11,
        paddingVertical: 7,
        borderRadius: 20,
      },
      link: {
        minHeight: 44,
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        color: p.accent,
        fontSize: 14,
        fontWeight: '700',
        fontFamily: FONT_SANS,
      } as never,
      portfolio: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
      capability: {
        ...row,
        display: 'flex',
        minHeight: 58,
        paddingHorizontal: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: p.line,
        gap: 10,
        backgroundColor: p.glass,
        flexGrow: 1,
        flexBasis: l.isPhone ? '100%' : l.isTablet ? '45%' : '22%',
      },
      guard: {
        ...glass,
        padding: l.isPhone ? 24 : 40,
        flexDirection: l.isStacked ? 'column' : 'row',
        gap: 25,
        alignItems: 'center',
      },
      guardIcon: {
        width: 66,
        height: 66,
        borderRadius: 20,
        backgroundColor: p.soft,
        alignItems: 'center',
        justifyContent: 'center',
      },
    });
  }, [t, l, ty, p]);
}
function Orb() {
  const s = usePremiumStyles();
  const t = useTokens();
  return (
    <LinearGradient
      testID="premium-orb"
      colors={[t.brand, t.violet]}
      style={s.orb}
    >
      <FontAwesome6
        name="wand-magic-sparkles"
        size={18}
        color={t.textOnScrim}
        aria-hidden
      />
    </LinearGradient>
  );
}
function Icon({ name, size = 17 }: { name: string; size?: number }) {
  const p = premiumTokens(useTokens());
  return (
    <FontAwesome6
      name={name as never}
      size={size}
      color={p.accent}
      aria-hidden
    />
  );
}
export function Dashboard() {
  const s = usePremiumStyles();
  const t = useTokens();
  const p = premiumTokens(t);
  const [active, setActive] = useState(0);
  const a = ACTIVITIES[active];
  return (
    <View testID="premium-dashboard" style={s.dashboard}>
      <View style={s.dashBar}>
        <View style={s.row}>
          <Icon name="table-cells-large" />
          <Text style={s.dashTitle}>Business command center</Text>
        </View>
        <View style={s.badge}>
          <View style={s.dot} />
          <Text style={s.tiny}>Interactive demo · Sample data</Text>
        </View>
      </View>
      <View style={s.dashBody}>
        <View testID="premium-dash-main" style={s.dashMain}>
          <View style={s.between}>
            <View style={{ minWidth: 0, flexShrink: 1, maxWidth: "100%" }}>
              <Text style={s.chartValue}>Your business. In sync.</Text>
              <Text style={s.muted}>
                Signals, decisions and momentum — connected.
              </Text>
            </View>
            <Text style={s.tiny}>This month · Sample data</Text>
          </View>
          <View
            testID="premium-activity-tabs"
            style={s.tabRow}
            role="group"
            aria-label="Sample business activity"
          >
            {ACTIVITIES.map((item, i) => (
              <Pressable
                testID={`activity-${i}`}
                key={item.label}
                accessibilityRole="button"
                aria-pressed={i === active}
                onPress={() => setActive(i)}
                style={[s.tab, i === active && s.tabActive]}
              >
                <Text style={[s.text, i === active && { fontWeight: "700" }]}>
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>
          <View testID="premium-metrics" style={s.metrics}>
            {[
              ["Revenue", a.revenue, "+18.6%"],
              ["Campaign reach", a.reach, "+24.2%"],
              ["Customers", a.customers, "+12.8%"],
            ].map(([name, value, delta]) => (
              <View key={name} testID="premium-metric" style={s.metric}>
                <View testID="premium-signal-spark" aria-hidden>
                  <Svg width="100%" height="48" viewBox="0 0 450 170">
                    <Path
                      d={a.points}
                      fill="none"
                      stroke={p.accent}
                      strokeWidth="7"
                    />
                  </Svg>
                </View>
                <Text style={s.muted}>{name}</Text>
                <Text style={s.metricValue}>{value}</Text>
                <Text style={s.delta}>{delta} · sample change</Text>
              </View>
            ))}
          </View>
          <View testID="premium-panels" style={s.panels}>
            <View testID="premium-growth-panel" style={s.chart}>
              <View style={s.between}>
                <Text style={s.dashTitle}>Growth across your business</Text>
                <Text style={s.tiny}>Revenue · Sample data</Text>
              </View>
              <View style={s.chartArea}>
                <Svg
                  width="100%"
                  height="100%"
                  viewBox="0 0 450 170"
                  preserveAspectRatio="none"
                  accessibilityLabel="Illustrative revenue trend rising through the month"
                  role="img"
                >
                  <Defs>
                    <SvgGradient id="premium-chart" x1="0" y1="0" x2="0" y2="1">
                      <Stop offset="0" stopColor={p.accent} stopOpacity=".28" />
                      <Stop offset="1" stopColor={p.accent} stopOpacity="0" />
                    </SvgGradient>
                  </Defs>
                  {[30, 75, 120, 165].map((y) => (
                    <Path
                      key={y}
                      d={`M0 ${y} H450`}
                      stroke={p.line}
                      strokeDasharray="3 5"
                    />
                  ))}
                  <Path
                    d={`${a.points} L450 170 L0 170 Z`}
                    fill="url(#premium-chart)"
                  />
                  <Path
                    testID="premium-chart-line"
                    d={a.points}
                    stroke={p.accent}
                    strokeWidth="3"
                    fill="none"
                  />
                  <Path
                    d="M0 152 C80 100 90 140 150 120 S220 130 275 95 S360 100 450 65"
                    stroke={t.violet}
                    strokeWidth="2"
                    fill="none"
                    strokeOpacity=".7"
                  />
                </Svg>
              </View>
              <View style={s.axis}>
                {["01", "07", "14", "21", "28"].map((day) => (
                  <Text style={s.tiny} key={day}>
                    {day}
                  </Text>
                ))}
              </View>
            </View>
            <View testID="premium-readiness-panel" style={s.mix}>
              <View style={s.between}>
                <Text style={s.dashTitle}>Launch readiness</Text>
                <Icon name="satellite-dish" />
              </View>
              <View
                testID="premium-radial-gauge"
                style={{
                  alignSelf: "center",
                  width: 180,
                  height: 180,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Svg
                  width="180"
                  height="180"
                  viewBox="0 0 180 180"
                  style={{ position: "absolute" }}
                  aria-hidden
                >
                  <Defs>
                    <SvgGradient id="readiness-glow">
                      <Stop offset="0" stopColor={p.accent} />
                      <Stop offset="1" stopColor={t.violet} />
                    </SvgGradient>
                  </Defs>
                  <Circle
                    cx="90"
                    cy="90"
                    r="74"
                    stroke={p.line}
                    strokeWidth="12"
                    fill="none"
                  />
                  <Circle
                    cx="90"
                    cy="90"
                    r="74"
                    stroke="url(#readiness-glow)"
                    strokeWidth="12"
                    fill="none"
                    strokeDasharray={`${[381, 409, 353][active]} 465`}
                    strokeLinecap="round"
                    rotation="-90"
                    origin="90,90"
                  />
                  <Circle
                    cx="90"
                    cy="90"
                    r="57"
                    stroke={p.line}
                    strokeWidth="1"
                    strokeDasharray="2 7"
                    fill="none"
                  />
                </Svg>
                <Text style={[s.metricValue, { fontSize: 40, lineHeight: 48 }]}>
                  {[82, 88, 76][active]}%
                </Text>
                <Text style={s.tiny}>Sample readiness</Text>
              </View>
              <Text style={s.muted}>Prepared. Waiting for your approval.</Text>
              <View style={s.row}>
                {[
                  ["instagram", "Social"],
                  ["envelope", "Email"],
                  ["bag-shopping", "Store"],
                ].map(([icon, label]) => (
                  <View
                    key={label}
                    testID="premium-connected-channel"
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <Icon name={icon} />
                    <Text style={s.tiny}>{label}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
          <View testID="premium-operations-grid">
            <View testID="premium-approval-panel">
              <View style={s.between}>
                <Text style={s.dashTitle}>Your decision desk</Text>
                <Text style={s.label}>03 READY</Text>
              </View>
              {[
                ["images", "Spring campaign creative", "Creative review"],
                [
                  "envelope-open-text",
                  "Collection launch email",
                  "Message review",
                ],
                ["calendar-check", "Social publishing plan", "Schedule review"],
              ].map(([icon, title, detail], i) => (
                <View key={title} testID="premium-approval-row">
                  <Icon name={icon} />
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={s.text}>{title}</Text>
                    <Text style={s.tiny}>{detail} · sample</Text>
                  </View>
                  <View style={{ flexDirection: "row", gap: 3 }}>
                    {[0, 1, 2, 3, 4].map((n) => (
                      <View
                        key={n}
                        style={{
                          width: 5,
                          height: 12 + ((n * 7 + i * 3) % 18),
                          borderRadius: 3,
                          backgroundColor: n > 2 ? t.violet : p.accent,
                          opacity: 0.4 + n * 0.12,
                        }}
                      />
                    ))}
                  </View>
                </View>
              ))}
            </View>
            <View testID="premium-orchestration-panel">
              <View style={s.between}>
                <Text style={s.dashTitle}>One goal. Connected execution.</Text>
                <Icon name="diagram-project" />
              </View>
              <View testID="premium-orchestration-path">
                {[
                  ["bullseye", "Goal"],
                  ["wand-magic-sparkles", "Create"],
                  ["check-double", "Review"],
                  ["paper-plane", "Publish"],
                ].map(([icon, label], i) => (
                  <View key={label} testID="premium-orchestration-node">
                    <View testID="premium-orchestration-icon">
                      <Icon name={icon} />
                    </View>
                    <Text style={s.tiny}>{label}</Text>
                    {i < 3 && <View testID="premium-flow-connector" />}
                  </View>
                ))}
              </View>
              <Text style={s.muted}>
                Illustrative workflow. Publishing requires your review and
                connected platforms.
              </Text>
            </View>
          </View>
          <View testID="premium-agent-insight" style={s.insight}>
            <Orb />
            <View style={{ flexShrink: 1, gap: 3 }}>
              <Text style={s.dashTitle}>FlowAgent insight</Text>
              <Text testID="dashboard-insight" style={s.muted}>
                {a.insight}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}
export function WorkflowDemo() {
  const s = usePremiumStyles();
  const p = premiumTokens(useTokens());
  const [stage, setStage] = useState(0);
  const [playing, setPlaying] = useState(false);
  const preference = useReducedMotion();
  const hydrated = useClientHydrated();
  const reduced = hydrated && preference;
  const a = STAGES[stage];
  const field = useConnectorField();
  useEffect(() => {
    if (!playing || reduced) return;
    const timer = setInterval(
      () => setStage((n) => (n + 1) % STAGES.length),
      4200,
    );
    return () => clearInterval(timer);
  }, [playing, reduced]);
  return (
    <View nativeID="home-workflow" style={s.section}>
      <Reveal style={s.sectionHead}>
        <Text style={s.label}>FROM “WHAT IF” TO WHAT’S NEXT</Text>
        <Heading level={2} style={s.h2}>
          Give FlowAgent a goal.{'\n'}Watch your business connect.
        </Heading>
        <Text style={s.body}>
          Ideas shouldn’t get lost between tools. FlowAgent helps coordinate the
          capabilities you already have, with the decisions that matter staying
          yours.
        </Text>
      </Reveal>
      <ConnectorSurface
        field={field}
        nativeID="premium-stage-flow"
        style={s.stepRow}
      >
        <Connectors
          field={field}
          links={[
            ['0', '1'],
            ['1', '2'],
            ['2', '3'],
            ['3', '4'],
          ]}
          color={p.accent}
          flow={playing}
          opacity={0.6}
        />
        {STAGES.map((item, i) => (
          <Pressable
            {...field.node(String(i))}
            key={item.name}
            testID={`demo-stage-${i}`}
            accessibilityRole="button"
            accessibilityLabel={`Demonstration stage ${i + 1}: ${item.name}`}
            aria-pressed={stage === i}
            style={[s.step, stage === i && s.stepActive]}
            onPress={() => {
              setStage(i);
              setPlaying(false);
            }}
          >
            <Icon name={item.icon} />
            <Text style={s.text}>
              {String(i + 1).padStart(2, '0')} · {item.name}
            </Text>
          </Pressable>
        ))}
      </ConnectorSurface>
      <View testID="premium-split" style={s.split}>
        <View style={s.copy}>
          <View style={s.row}>
            <Orb />
            <Text style={s.label}>FLOWAGENT, AT YOUR SIDE</Text>
          </View>
          <Heading level={3} style={s.h2}>
            {a.title}
          </Heading>
          <Text style={s.body}>{a.detail}</Text>
          <View style={s.row}>
            <SecondaryButton
              label={
                reduced ? 'Restart demo' : playing ? 'Pause demo' : 'Play demo'
              }
              icon={playing ? 'pause' : 'play'}
              onPress={() => {
                if (reduced) {
                  setStage(0);
                  setPlaying(false);
                } else setPlaying((v) => !v);
              }}
            />
            <PrimaryButton
              label={stage === 4 ? 'Replay demo' : 'Next stage'}
              icon="arrow-right"
              iconRight
              onPress={() => {
                setStage((n) => (n + 1) % 5);
                setPlaying(false);
              }}
            />
          </View>
          <Text style={s.tiny}>
            Demonstration only · No workflows run. No credits used.
            {reduced ? ' Reduced motion is on; use Next stage.' : ''}
          </Text>
        </View>
        <View testID="campaign-demo" style={s.demo}>
          <View style={s.between}>
            <Text style={s.dashTitle}>Spring collection launch</Text>
            <View style={s.badge}>
              <Text style={s.tiny}>DEMO · {stage + 1} / 5</Text>
            </View>
          </View>
          <Text style={s.bodySmall}>{a.body}</Text>
          <View
            key={stage}
            role="status"
            testID="premium-demo-result"
            style={s.result}
          >
            <View style={s.row}>
              <Icon name={a.icon} />
              <Text style={s.dashTitle}>{a.result}</Text>
            </View>
            {a.items.map((item) => (
              <View key={item} style={s.resultItem}>
                <Icon name="check" size={12} />
                <Text style={[s.text, { flexShrink: 1 }]}>{item}</Text>
              </View>
            ))}
          </View>
          <View style={s.progress}>
            <View
              style={{
                height: 3,
                width: `${(stage + 1) * 20}%`,
                backgroundColor: p.accent,
              }}
            />
          </View>
          <Text style={s.tiny}>
            {stage === 4
              ? 'Simulated outcome. Nothing has been sent or published.'
              : 'Prepared work is reviewed before permitted actions execute.'}
          </Text>
        </View>
      </View>
    </View>
  );
}
