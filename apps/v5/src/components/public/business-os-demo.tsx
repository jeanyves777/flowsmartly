import { useState, type ReactNode } from "react";
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type TextStyle,
} from "react-native";
import Svg, {
  Circle,
  Mask,
  Ellipse,
  RadialGradient,
  Defs,
  LinearGradient as Gradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";
import FontAwesome6 from "./font-awesome";
import { FONT_SANS, PrimaryButton, SatinControl } from "./ui";
import { ImageAsset, ResponsiveArt, IllustrativeFilm } from "./media";
import { useRouter } from "expo-router";
import { ROUTES } from "./nav";
import { BrandLogo } from "./brand-logo";
import { LinearGradient } from "expo-linear-gradient";
import { useInView, useSceneVisible } from "./motion";
import { useTokens } from "@/theme/v5-theme-provider";
import { hexToRgba, premiumTokens } from "@/theme/tokens";

// Fictional, deterministic display fixtures. No business or workflow execution authority.
const ACTIVITIES = [
  {
    label: "Overview",
    revenue: "$24,860",
    reach: "128.4K",
    customers: "1,248",
    insight: "Your spring collection campaign is ready for review.",
  },
  {
    label: "Campaigns",
    revenue: "$8,420",
    reach: "42.8K",
    customers: "386",
    insight: "Email and social drafts are prepared. Review before publishing.",
  },
  {
    label: "Customers",
    revenue: "$16,440",
    reach: "85.6K",
    customers: "862",
    insight: "12 sample follow-ups are waiting for your review.",
  },
];
type Tone =
  | "turquoise"
  | "emerald"
  | "amber"
  | "lavender"
  | "electric"
  | "coral"
  | "champagne";
const CHANNELS: { name: string; tone: Tone; icon: string; detail: string }[] = [
  {
    name: "Social",
    tone: "turquoise",
    icon: "instagram",
    detail: "Social creative → campaign → review queue",
  },
  {
    name: "Email",
    tone: "lavender",
    icon: "envelope",
    detail: "Email drafts → customer journey → review queue",
  },
  {
    name: "Store",
    tone: "champagne",
    icon: "bag-shopping",
    detail: "Store collection → product campaign → review queue",
  },
];
const FLOW_DETAILS = [
  ["42.7K reach", "96 assets", "12 items"],
  ["28.1K reach", "14 active", "8 approved"],
  ["57.6K reach", "3 flows", "Sample lift"],
];
const SPARKS = [
  "M0 30 C8 32 12 18 22 24 S36 29 45 16 S60 23 70 11 S86 13 96 4",
  "M0 32 C8 27 14 33 24 25 S36 30 46 19 S60 22 70 12 S84 16 96 4",
  "M0 30 C8 33 14 20 24 23 S38 26 46 16 S60 20 70 11 S84 15 96 4",
];

function Icon({
  name,
  tone = "electric",
  size = 15,
}: {
  name: string;
  tone?: Tone;
  size?: number;
}) {
  const p = premiumTokens(useTokens());
  return (
    <FontAwesome6
      name={name as never}
      size={size}
      color={p.signalInk[tone]}
      aria-hidden
    />
  );
}
function Panel({
  children,
  id,
  title,
  eyebrow,
  tone = "electric",
}: {
  children: ReactNode;
  id: string;
  title: string;
  eyebrow?: string;
  tone?: Tone;
}) {
  const t = useTokens();
  const p = premiumTokens(t);
  return (
    <View
      testID={id}
      style={{
        borderWidth: 1,
        borderColor: p.materials.edge,
        borderRadius: 16,
        padding: 14,
        gap: 8,
        minWidth: 0,
        backgroundColor: p.materials.matte,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          gap: 10,
          alignItems: "center",
        }}
      >
        <Text
          style={{
            fontFamily: FONT_SANS,
            color: t.text,
            fontSize: 14,
            lineHeight: 20,
            fontWeight: "700",
          }}
        >
          {title}
        </Text>
        {eyebrow && (
          <Text
            style={{
              fontFamily: FONT_SANS,
              fontSize: 11,
              letterSpacing: 1.2,
              fontWeight: "700",
              color: p.signalInk[tone],
            }}
          >
            {eyebrow}
          </Text>
        )}
      </View>
      {children}
    </View>
  );
}

export function BusinessOSDemo() {
  const router = useRouter();
  const t = useTokens();
  const p = premiumTokens(t);
  const c = p.signals;
  const ink = p.signalInk;
  const [entered, setEntered] = useState(false);
  const chartRef = useInView(() => setEntered(true), { threshold: 0.1 });
  const sceneVisible = useSceneVisible(chartRef);
  const [active, setActive] = useState(0);
  const [period, setPeriod] = useState(0);
  const [flow, setFlow] = useState(0);
  const [day, setDay] = useState(3);
  const [query, setQuery] = useState("");
  const [queue, setQueue] = useState(0);
  const a = ACTIVITIES[active];
  const text = {
    fontFamily: FONT_SANS,
    color: t.text,
    fontSize: 12,
    lineHeight: 18,
  };
  const muted = { ...text, color: t.textMuted, fontSize: 11 };
  const label = {
    ...muted,
    fontSize: 11,
    letterSpacing: 1.4,
    fontWeight: "700" as const,
  };
  const values = [38, 61, 52, 78, 65, 87, 72].map((v, i) =>
    Math.min(98, v + active * 3 + (period ? i * 2 : 0)),
  );
  const platforms = [
    {
      name: "Instagram",
      icon: "instagram",
      tone: "coral" as Tone,
      status: "Creative review",
      level: 74,
    },
    {
      name: "Email",
      icon: "envelope",
      tone: "lavender" as Tone,
      status: "Drafts prepared",
      level: 88,
    },
    {
      name: "FlowShop",
      icon: "bag-shopping",
      tone: "emerald" as Tone,
      status: "Collection ready",
      level: 62,
    },
  ].filter((x) => x.name.toLowerCase().includes(query.toLowerCase()));
  return (
    <View
      ref={chartRef as never}
      nativeID={entered ? "os-charts-active" : undefined}
      testID="premium-dashboard"
      {...{ dataSet: { sceneVisible: sceneVisible ? "true" : "false" } }}
      style={{
        width: "100%",
        maxWidth: 1360,
        alignSelf: "center",
        borderWidth: 1,
        borderColor: p.materials.edge,
        borderRadius: 24,
        overflow: "hidden",
        backgroundColor: p.materials.smoke,
      }}
    >
      <AtmosphericWaves />
      <View testID="os-toolbar">
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Icon name="layer-group" />
          <Text style={{ ...text, fontWeight: "700" }}>
            Dashboard <Text style={muted}>/ Northstar Studio</Text>
          </Text>
        </View>
        <View testID="os-toolbar-controls">
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Icon name="magnifying-glass" size={12} />
            <TextInput
              testID="os-connection-search"
              accessibilityLabel="Filter sample connected platforms"
              placeholder="Find a connection…"
              placeholderTextColor={t.textMuted}
              value={query}
              onChangeText={setQuery}
              style={{
                ...text,
                minHeight: 36,
                width: 155,
                paddingHorizontal: 3,
              }}
            />
          </View>
          <View testID="os-demo-status">
            <View
              style={{
                width: 5,
                height: 5,
                borderRadius: 5,
                backgroundColor: c.emerald,
              }}
            />
            <Text style={muted}>Interactive demo · Sample data</Text>
          </View>
        </View>
      </View>
      <View testID="os-workspace">
        <View testID="premium-sidebar">
          <ImageAsset
            source={require("../../../assets/images/v5w/flowsmartly-logo.png")}
            alt="FlowSmartly"
            contentFit="contain"
            style={{ width: 174, height: 40, alignSelf: "flex-start" }}
          />
          <View
            style={{
              gap: 5,
              paddingBottom: 12,
              borderBottomWidth: 1,
              borderColor: p.line,
            }}
          >
            <Text style={label}>SAMPLE BUSINESS</Text>
            <Text style={{ ...text, fontWeight: "700", fontSize: 15 }}>
              Northstar studio
            </Text>
            <Text style={muted}>Your business, connected.</Text>
          </View>
          <Text style={label}>WORKSPACE</Text>
          {ACTIVITIES.map((item, i) => (
            <SatinControl
              variant="navigation"
              key={item.label}
              accessibilityRole="button"
              aria-pressed={i === active}
              onPress={() => setActive(i)}
              testID="os-sidebar-item"
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
                padding: 10,
                borderRadius: 10,
                backgroundColor: i === active ? p.soft : undefined,
              }}
            >
              <Icon
                name={["table-cells-large", "bullhorn", "users"][i]}
                tone={["electric", "coral", "turquoise"][i] as Tone}
              />
              <Text
                style={{ ...text, fontWeight: i === active ? "700" : "400" }}
              >
                {item.label}
              </Text>
            </SatinControl>
          ))}
          <Text style={{ ...label, marginTop: 14 }}>YOUR TOOLS</Text>
          {[
            ["wand-magic-sparkles", "FlowAgent", "lavender"],
            ["images", "Creative Studio", "coral"],
            ["diagram-project", "Automations", "turquoise"],
            ["chart-pie", "Analytics", "champagne"],
          ].map(([icon, name, tone]) => (
            <View
              key={name}
              style={{
                flexDirection: "row",
                gap: 10,
                padding: 9,
                alignItems: "center",
              }}
            >
              <Icon name={icon} tone={tone as Tone} />
              <Text style={muted}>{name}</Text>
            </View>
          ))}
          <View testID="os-sidebar-agent">
            <IllustrativeFilm
              name="premium/motion-sidebar"
              posterName="premium/os-sidebar-sculpture"
              fit="contain"
              softEdges
              alt="Original satin chrome orbital sculpture with turquoise and amber glass spheres"
              sizes="220px"
              style={{ width: 222, height: 240, marginLeft: -18 }}
            />
            <Text style={{ ...text, fontWeight: "700" }}>
              A little intelligence. Everywhere.
            </Text>
            <Text style={muted}>
              Sample workspace. You approve every next move.
            </Text>
          </View>
        </View>
        <View
          testID="premium-dash-main"
          style={{ flex: 1, minWidth: 0, padding: 18, gap: 14 }}
        >
          <View testID="os-heading">
            <View style={{ gap: 3, minWidth: 0, width: "100%", flexShrink: 1 }}>
              <Text
                style={{
                  ...text,
                  fontSize: 30,
                  lineHeight: 36,
                  fontWeight: "700",
                  letterSpacing: -0.8,
                }}
              >
                Your business, in motion.
              </Text>
              <Text style={muted}>
                A coordinated view of signals, creativity and outcomes.
              </Text>
            </View>
            <View
              testID="os-heading-controls"
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "flex-end",
                gap: 10,
                flexWrap: "wrap",
              }}
            >
              <SatinControl
                tone="champagne"
                accessibilityRole="button"
                accessibilityLabel={`${period ? "Last 30 days" : "Last 7 days"} sample chart window. Activate to change`}
                onPress={() => setPeriod((v) => 1 - v)}
                testID="os-period-selector"
              >
                <Icon name="calendar-days" tone="champagne" size={12} />
                <Text style={text}>
                  {period ? "Last 30 days" : "Last 7 days"}
                </Text>
                <Icon name="chevron-down" size={9} />
              </SatinControl>{" "}
              <View
                testID="premium-activity-tabs"
                style={{ flexDirection: "row", gap: 4 }}
                role="group"
                aria-label="Sample business activity"
              >
                {ACTIVITIES.map((v, i) => (
                  <SatinControl
                    variant="tab"
                    key={v.label}
                    testID={`activity-${i}`}
                    accessibilityRole="button"
                    aria-pressed={i === active}
                    onPress={() => setActive(i)}
                    style={{
                      paddingHorizontal: 14,
                      minHeight: 36,
                      justifyContent: "center",
                      borderRadius: 8,
                      backgroundColor: i === active ? p.soft : undefined,
                    }}
                  >
                    <Text
                      style={{
                        ...text,
                        color: i === active ? p.accent : t.textMuted,
                        fontWeight: i === active ? "700" : "400",
                      }}
                    >
                      {v.label}
                    </Text>
                  </SatinControl>
                ))}
              </View>
            </View>
          </View>

          <View testID="premium-metrics">
            {[
              ["Revenue", a.revenue, "champagne", "+18.6%"],
              ["Campaign reach", a.reach, "turquoise", "+24.2%"],
              ["Customers", a.customers, "lavender", "+12.8%"],
            ].map(([name, value, tone, change], i) => (
              <View
                key={name}
                testID="premium-metric"
                style={{
                  borderWidth: 1,
                  borderColor: p.materials.edge,
                  borderRadius: 14,
                  padding: 15,
                  minWidth: 0,
                  flex: 1,
                  gap: 5,
                  backgroundColor: p.materials.matte,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    gap: 7,
                  }}
                >
                  <Text style={muted}>{name}</Text>
                  <Icon
                    name={["coins", "satellite-dish", "users"][i]}
                    tone={tone as Tone}
                    size={12}
                  />
                </View>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                  }}
                >
                  <Text
                    style={{
                      ...text,
                      fontSize: 34,
                      lineHeight: 41,
                      fontWeight: "700",
                      letterSpacing: -1,
                    }}
                  >
                    {value}
                  </Text>
                  <Svg width="90" height="40" viewBox="0 0 100 40" aria-hidden>
                    <Defs>
                      <Gradient id={`spark-${i}`}>
                        <Stop offset="0" stopColor={c[tone as Tone]} />
                        <Stop
                          offset="1"
                          stopColor={
                            c[i === 0 ? "amber" : i === 1 ? "emerald" : "coral"]
                          }
                        />
                      </Gradient>
                      <Gradient
                        id={`spark-area-${i}`}
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <Stop
                          offset="0"
                          stopColor={c[tone as Tone]}
                          stopOpacity=".16"
                        />
                        <Stop
                          offset="1"
                          stopColor={c[tone as Tone]}
                          stopOpacity="0"
                        />
                      </Gradient>
                    </Defs>
                    <Path
                      d={`${SPARKS[(i + active) % 3]} L96 40 L0 40 Z`}
                      fill={`url(#spark-area-${i})`}
                    />
                    <Circle cx="96" cy="4" r="2.2" fill={c[tone as Tone]} />
                    <Path
                      testID="os-sparkline"
                      d={SPARKS[(i + active) % 3]}
                      stroke={`url(#spark-${i})`}
                      strokeWidth="2.5"
                      fill="none"
                      strokeLinecap="round"
                    />
                  </Svg>
                </View>
                <Text style={{ ...muted, color: ink[tone as Tone] }}>
                  {change} <Text style={muted}>· illustrative change</Text>
                </Text>
              </View>
            ))}
          </View>
          <View testID="os-primary-grid">
            <Panel
              id="os-flow-panel"
              title="Cross-platform momentum"
              eyebrow="CONNECTED SIGNALS"
              tone="turquoise"
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "baseline",
                  gap: 10,
                }}
              >
                <Text
                  style={{
                    ...text,
                    fontSize: 25,
                    lineHeight: 30,
                    fontWeight: "700",
                  }}
                >
                  {["2,486", "1,240", "862"][active]}
                </Text>
                <Text style={{ ...muted, color: ink.turquoise }}>
                  sample coordinated actions
                </Text>
              </View>
              <FlowVisualization
                flow={flow}
                onFlow={setFlow}
                text={text}
                muted={muted}
              />
              <Text testID="os-flow-tooltip" style={muted}>
                {CHANNELS[flow].detail} · illustrative flow
              </Text>
            </Panel>
            <Panel
              id="os-bars-panel"
              title="A week of momentum"
              eyebrow="PREPARED ACTIVITY"
              tone="coral"
            >
              <View
                style={{ flexDirection: "row", gap: 7, alignItems: "baseline" }}
              >
                <Text
                  style={{
                    ...text,
                    fontSize: 25,
                    lineHeight: 30,
                    fontWeight: "700",
                  }}
                >
                  {values.reduce((a, b) => a + b, 0)}
                </Text>
                <Text style={muted}>sample actions</Text>
              </View>
              <View
                testID="os-bar-chart"
                style={{
                  flexDirection: "row",
                  gap: 10,
                  height: 210,
                  alignItems: "flex-end",
                  paddingTop: 12,
                }}
              >
                {values.map((v, i) => {
                  const tone: Tone = [
                    "lavender",
                    "turquoise",
                    "electric",
                    "emerald",
                    "champagne",
                    "amber",
                    "coral",
                  ][i] as Tone;
                  return (
                    <Pressable
                      key={i}
                      accessibilityRole="button"
                      testID={`os-bar-${i}`}
                      aria-pressed={day === i}
                      onPress={() => setDay(i)}
                      onHoverIn={() => setDay(i)}
                      onFocus={() => setDay(i)}
                      style={{
                        flex: 1,
                        alignItems: "center",
                        gap: 8,
                        height: "100%",
                        justifyContent: "flex-end",
                      }}
                    >
                      <Text
                        style={{ ...text, fontSize: 11, fontWeight: "700" }}
                      >
                        {v}
                      </Text>
                      <View
                        testID="os-gradient-bar"
                        style={{
                          width: "100%",
                          height: `${(v / Math.max(...values)) * 75}%`,
                          borderRadius: 0,
                          overflow: "visible",
                          borderWidth: 0,
                          borderColor: hexToRgba(c[tone], 0.5),
                        }}
                      >
                        <LinearGradientBar
                          color={c[tone]}
                          selected={day === i}
                        />
                      </View>
                      <Text style={{ ...muted, fontSize: 11 }}>
                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i]}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text
                testID="os-bar-tooltip"
                accessibilityLiveRegion="polite"
                style={{ ...muted, color: ink.coral }}
              >
                {
                  [
                    "Monday",
                    "Tuesday",
                    "Wednesday",
                    "Thursday",
                    "Friday",
                    "Saturday",
                    "Sunday",
                  ][day]
                }{" "}
                · {values[day]} sample actions · {period ? "30-day" : "7-day"}{" "}
                view
              </Text>
            </Panel>
          </View>
          <View testID="os-secondary-grid">
            <Panel
              id="os-mix-panel"
              title="Revenue source mix"
              eyebrow="SAMPLE"
              tone="champagne"
            >
              <View
                style={{
                  flexDirection: "row",
                  gap: 12,
                  alignItems: "center",
                  justifyContent: "space-around",
                }}
              >
                <View
                  testID="premium-doughnut"
                  style={{
                    width: 170,
                    height: 170,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Svg
                    width="170"
                    height="170"
                    viewBox="0 0 132 132"
                    style={{ position: "absolute" }}
                    aria-hidden
                  >
                    <Defs>
                      {[c.turquoise, c.lavender, c.champagne].map(
                        (color, n) => (
                          <Gradient
                            key={color}
                            id={`donut-${n}`}
                            x1="0"
                            y1="0"
                            x2="1"
                            y2="1"
                          >
                            <Stop
                              offset="0"
                              stopColor={color}
                              stopOpacity=".75"
                            />
                            <Stop offset=".45" stopColor={color} />
                            <Stop
                              offset="1"
                              stopColor={color}
                              stopOpacity=".8"
                            />
                          </Gradient>
                        ),
                      )}
                    </Defs>
                    {[8, 0].flatMap((shift) =>
                      [0, 1, 2].map((n) => (
                        <Circle
                          key={`${shift}-${n}`}
                          cx="66"
                          cy={64 + shift}
                          r="45"
                          fill="none"
                          stroke={
                            shift
                              ? [c.turquoise, c.lavender, c.champagne][n]
                              : `url(#donut-${n})`
                          }
                          strokeOpacity={shift ? 0.42 : 1}
                          strokeWidth="23"
                          strokeDasharray={`${[112, 90, 73][n]} 283`}
                          strokeDashoffset={-[0, 116, 210][n]}
                          rotation="-90"
                          origin={`66,${64 + shift}`}
                        />
                      )),
                    )}
                    <Circle
                      cx="66"
                      cy="64"
                      r="56.5"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeOpacity=".08"
                      strokeWidth=".7"
                    />
                  </Svg>
                  <Text style={{ ...text, fontSize: 20, fontWeight: "700" }}>
                    100%
                  </Text>
                  <Text style={{ ...muted, fontSize: 11 }}>sample mix</Text>
                </View>
                <View style={{ gap: 10 }}>
                  {CHANNELS.map((ch, i) => (
                    <View key={ch.name} style={{ gap: 2 }}>
                      <Text
                        style={{
                          ...text,
                          color: ink[ch.tone],
                          fontWeight: "700",
                        }}
                      >
                        {[40, 33, 27][i]}%
                      </Text>
                      <Text style={muted}>{ch.name}</Text>
                    </View>
                  ))}
                </View>
              </View>
              <Text style={muted}>
                Illustrative attribution across channels.
              </Text>
            </Panel>
            <Panel
              id="os-connections-panel"
              title="System connections"
              eyebrow="DEMO"
              tone="emerald"
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text style={label}>PLATFORM</Text>
                <Text style={label}>READINESS</Text>
              </View>
              {platforms.map((v) => (
                <View
                  key={v.name}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 9,
                    paddingVertical: 6,
                    borderTopWidth: 1,
                    borderColor: p.materials.edge,
                  }}
                >
                  <View
                    testID="os-platform-logo"
                    style={{
                      width: 30,
                      height: 30,
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: 9,
                      overflow: "hidden",
                      backgroundColor: hexToRgba(c[v.tone], 0.13),
                    }}
                  >
                    {v.name === "Instagram" ? (
                      <LinearGradient
                        colors={[c.coral, c.lavender]}
                        style={{
                          width: 30,
                          height: 38,
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <BrandLogo name="instagram" size={19} color="#FFFFFF" />
                      </LinearGradient>
                    ) : v.name === "FlowShop" ? (
                      <ImageAsset
                        source={require("../../../assets/images/v5w/flowsmartly-mark.png")}
                        alt="FlowSmartly"
                        contentFit="contain"
                        style={{ width: 23, height: 23 }}
                      />
                    ) : (
                      <Icon name="envelope" tone="lavender" size={18} />
                    )}
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={text}>{v.name}</Text>
                    <View
                      style={{
                        flexDirection: "row",
                        gap: 5,
                        alignItems: "center",
                      }}
                    >
                      <View
                        style={{
                          width: 4,
                          height: 4,
                          borderRadius: 4,
                          backgroundColor: c[v.tone],
                        }}
                      />
                      <Text style={{ ...muted, fontSize: 11, lineHeight: 16 }}>
                        {v.status}
                      </Text>
                    </View>
                  </View>
                  <View style={{ gap: 5, alignItems: "flex-end" }}>
                    <Text
                      style={{
                        ...muted,
                        fontSize: 11,
                        lineHeight: 14,
                        color: ink[v.tone],
                        fontWeight: "700",
                      }}
                    >
                      {v.level}%
                    </Text>
                    <View style={{ flexDirection: "row", gap: 2 }}>
                      {Array.from({ length: 6 }, (_, i) => (
                        <View
                          key={i}
                          style={{
                            width: 7,
                            height: 6,
                            borderRadius: 2,
                            backgroundColor:
                              i < Math.round((v.level / 100) * 6)
                                ? c[v.tone]
                                : p.soft,
                            transform: [{ skewX: "-12deg" }],
                          }}
                        />
                      ))}
                    </View>
                  </View>
                </View>
              ))}
              {!platforms.length && (
                <Text style={muted}>No sample connections match.</Text>
              )}
              <Text style={{ ...muted, fontSize: 11, lineHeight: 16 }}>
                Illustrative connections. No live accounts.
              </Text>
            </Panel>
            <Panel
              id="os-readiness-panel"
              title="Launch readiness"
              eyebrow="REVIEW FIRST"
              tone="amber"
            >
              <View
                style={{ flexDirection: "row", gap: 12, alignItems: "center" }}
              >
                <View
                  testID="premium-radial-gauge"
                  style={{
                    width: 128,
                    height: 128,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Svg
                    width="128"
                    height="128"
                    viewBox="0 0 100 100"
                    style={{ position: "absolute" }}
                    aria-hidden
                  >
                    <Defs>
                      {[c.turquoise, c.coral, c.champagne].map((color, n) => (
                        <Gradient key={color} id={`dial-${n}`}>
                          <Stop
                            offset="0"
                            stopColor={color}
                            stopOpacity=".65"
                          />
                          <Stop offset=".5" stopColor={color} />
                          <Stop offset="1" stopColor={color} stopOpacity=".8" />
                        </Gradient>
                      ))}
                    </Defs>
                    {Array.from({ length: 48 }, (_, j) => {
                      const angle = (j / 48) * Math.PI * 2;
                      const inner = j % 4 === 0 ? 46.4 : 47.4;
                      return (
                        <Path
                          key={`tick-${j}`}
                          d={`M${50 + Math.cos(angle) * inner} ${50 + Math.sin(angle) * inner} L${50 + Math.cos(angle) * 49.5} ${50 + Math.sin(angle) * 49.5}`}
                          stroke={j % 4 === 0 ? c.champagne : t.textMuted}
                          strokeOpacity={j % 4 === 0 ? 0.38 : 0.18}
                          strokeWidth=".55"
                        />
                      );
                    })}
                    {[0, 1, 2].flatMap((n) => {
                      const radius = 42 - n * 8;
                      const circumference = 2 * Math.PI * radius;
                      return [
                        <Circle
                          key={`track-${n}`}
                          cx="50"
                          cy="51"
                          r={radius}
                          stroke={p.materials.edge}
                          strokeWidth="5"
                          fill="none"
                        />,
                        <Circle
                          key={`arc-${n}`}
                          cx="50"
                          cy="50"
                          r={radius}
                          stroke={`url(#dial-${n})`}
                          strokeWidth="4.7"
                          strokeLinecap="round"
                          fill="none"
                          strokeDasharray={`${(circumference * [82, 88, 76][active]) / 100} ${circumference}`}
                          rotation="-90"
                          origin="50,50"
                        />,
                      ];
                    })}
                  </Svg>
                  <Text style={{ ...text, fontWeight: "700", fontSize: 23 }}>
                    {[82, 88, 76][active]}%
                  </Text>
                </View>
                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={{ ...text, fontWeight: "700" }}>
                    Your decision desk
                  </Text>
                  <Text style={muted}>
                    03 prepared items{"\n"}Awaiting your approval
                  </Text>
                </View>
              </View>
              <SatinControl
                tone="lavender"
                accessibilityRole="button"
                onPress={() => setQueue((v) => (v + 1) % 3)}
                testID="os-approval-selector"
              >
                <Icon
                  name={["images", "envelope", "calendar-check"][queue]}
                  tone={["coral", "lavender", "turquoise"][queue] as Tone}
                />
                <View style={{ flex: 1 }}>
                  <Text style={text}>
                    {
                      ["Spring creative", "Launch email", "Social schedule"][
                        queue
                      ]
                    }
                  </Text>
                  <Text style={muted}>Sample item {queue + 1} of 3</Text>
                </View>
                <Icon name="arrow-right" tone="champagne" size={11} />
              </SatinControl>
            </Panel>
          </View>
          <View testID="premium-agent-insight">
            <AtmosphericWaves banner />
            <ResponsiveArt
              name="premium/os-agent-orb"
              alt="Original FlowAgent intelligence orb, blue-violet glass with an amber core and satin chrome orbital rings"
              sizes="220px"
              style={{ width: 180, height: 170 }}
            />
            <View
              testID="os-banner-copy"
              style={{ flex: 1, minWidth: 200, gap: 8 }}
            >
              <Text style={{ ...text, fontSize: 16, fontWeight: "700" }}>
                FlowAgent
              </Text>
              <Text
                testID="os-banner-title"
                style={{
                  ...text,
                  fontSize: 29,
                  lineHeight: 35,
                  fontWeight: "700",
                  letterSpacing: -0.8,
                }}
              >
                Your next move, prepared.
              </Text>
              <Text
                testID="dashboard-insight"
                style={{ ...text, fontSize: 13, lineHeight: 20 }}
              >
                {a.insight}
              </Text>
              <Text style={muted}>
                Sample demonstration. You remain in control.
              </Text>
            </View>
            <PrimaryButton
              label="Explore FlowAgent"
              webHref={ROUTES.flowAgent}
              onPress={() => router.push(ROUTES.flowAgent as never)}
              icon="arrow-right"
              iconRight
            />
          </View>
        </View>
      </View>
    </View>
  );
}

// Single geometry model for DOM nodes, measured SVG ports, masking and ribbons.
const FLOW_LAYOUT = {
  width: 640,
  height: 220,
  nodeWidth: 120,
  nodeHeight: 44,
  columns: [0, 260, 520],
  rows: [40, 110, 180],
  portStep: 12,
  band: 10,
};
function flowCurve(x0: number, x1: number, y0: number, y1: number, offset = 0) {
  const bend = (x1 - x0) * 0.52;
  return `M${x0} ${y0 + offset} C${x0 + bend} ${y0 + offset} ${x1 - bend} ${y1 + offset} ${x1} ${y1 + offset}`;
}
function flowBand(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  width: number,
) {
  const bend = (x1 - x0) * 0.52;
  const half = width / 2;
  return `${flowCurve(x0, x1, y0, y1, -half)} L${x1} ${y1 + half} C${x1 - bend} ${y1 + half} ${x0 + bend} ${y0 + half} ${x0} ${y0 + half} Z`;
}
function FlowVisualization({
  flow,
  onFlow,
  text,
  muted,
}: {
  flow: number;
  onFlow: (value: number) => void;
  text: TextStyle;
  muted: TextStyle;
}) {
  const t = useTokens();
  const p = premiumTokens(t);
  const g = FLOW_LAYOUT;
  const [measuredWidth, setMeasuredWidth] = useState(g.width);
  const scale = measuredWidth / g.width;
  const columns = g.columns.map((x) => x * scale);
  const nodeWidth = g.nodeWidth * scale;
  const cap = g.nodeHeight / 2;
  // Port centerlines extend into the capsule caps. The exact capsule mask trims
  // the faces to the curved edges, with no paint beneath text or icons.
  const segments = CHANNELS.flatMap((ch, i) =>
    [0, 1, 2].flatMap((j) => [
      {
        id: `in-${i}-${j}`,
        x0: columns[0] + nodeWidth - cap,
        x1: columns[1] + cap,
        y0: g.rows[i] + (j - 1) * g.portStep,
        y1: g.rows[j] + (i - 1) * g.portStep,
        from: p.signals[ch.tone],
        to: p.signals[CHANNELS[j].tone],
        channel: i,
      },
      {
        id: `out-${i}-${j}`,
        x0: columns[1] + nodeWidth - cap,
        x1: columns[2] + cap,
        y0: g.rows[j] + (i - 1) * g.portStep,
        y1: g.rows[i] + (j - 1) * g.portStep,
        from: p.signals[CHANNELS[j].tone],
        to: p.signals[ch.tone],
        channel: i,
      },
    ]),
  );
  return (
    <ScrollView
      horizontal
      role="region"
      tabIndex={0}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ flexGrow: 1 }}
      accessibilityLabel="Illustrative channel flow diagram"
    >
      <View
        testID="os-flow-layout"
        onLayout={(event) => {
          const width = event.nativeEvent.layout.width;
          setMeasuredWidth((previous) =>
            Math.abs(width - previous) > 0.5 ? width : previous,
          );
        }}
        style={{
          width: g.width,
          minWidth: g.width,
          flexGrow: 1,
          height: g.height,
        }}
      >
        <Svg
          testID="os-flow-svg"
          width="100%"
          height={g.height}
          viewBox={`0 0 ${measuredWidth} ${g.height}`}
          preserveAspectRatio="none"
          role="img"
          accessibilityLabel="Illustrative channel ribbons join three balanced node columns at their curved edges"
        >
          <Defs>
            <Mask
              id="os-flow-open-space"
              maskUnits="userSpaceOnUse"
              maskContentUnits="userSpaceOnUse"
              maskType="luminance"
              x="0"
              y="0"
              width={measuredWidth}
              height={g.height}
            >
              <Rect
                x="0"
                y="0"
                width={measuredWidth}
                height={g.height}
                fill="#FFFFFF"
              />
              {columns.flatMap((x, j) =>
                g.rows.map((y, i) => (
                  <Rect
                    testID="os-flow-node-mask"
                    key={`${j}-${i}`}
                    x={x}
                    y={y - cap}
                    width={nodeWidth}
                    height={g.nodeHeight}
                    rx={cap}
                    fill="#000000"
                  />
                )),
              )}
            </Mask>
            {segments.map((s) => (
              <Gradient
                key={s.id}
                id={`ribbon-${s.id}`}
                x1="0"
                y1="0"
                x2="1"
                y2="0"
              >
                <Stop offset="0" stopColor={s.from} stopOpacity=".92" />
                <Stop offset=".32" stopColor={s.from} stopOpacity=".76" />
                <Stop offset=".68" stopColor={s.to} stopOpacity=".9" />
                <Stop offset="1" stopColor={s.to} stopOpacity=".95" />
              </Gradient>
            ))}
            <Gradient id="ribbon-satin-shade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity=".18" />
              <Stop offset=".35" stopColor="#FFFFFF" stopOpacity=".025" />
              <Stop offset="1" stopColor="#071449" stopOpacity=".24" />
            </Gradient>
          </Defs>
          {segments.map((s) => (
            <Path
              key={s.id}
              testID="os-sankey-stream"
              mask="url(#os-flow-open-space)"
              d={flowBand(s.x0, s.x1, s.y0, s.y1, g.band)}
              fill={`url(#ribbon-${s.id})`}
              opacity={flow === s.channel ? 0.85 : 0.52}
            />
          ))}
          {segments.map((s) => (
            <Path
              key={`shade-${s.id}`}
              mask="url(#os-flow-open-space)"
              d={flowBand(s.x0, s.x1, s.y0, s.y1, g.band)}
              fill="url(#ribbon-satin-shade)"
            />
          ))}
          {segments.map((s) => (
            <Path
              key={`light-${s.id}`}
              testID="os-ribbon-highlight"
              mask="url(#os-flow-open-space)"
              d={flowCurve(s.x0, s.x1, s.y0, s.y1, -g.band * 0.35)}
              stroke="#FFFFFF"
              strokeOpacity=".13"
              strokeWidth="1"
              strokeLinecap="butt"
              fill="none"
            />
          ))}
        </Svg>
        {[
          ["Social", "Creative", "Review"],
          ["Email", "Campaigns", "Approval"],
          ["Store", "Journeys", "Outcomes"],
        ].flatMap((row, i) =>
          row.map((name, j) => (
            <SatinControl
              key={name}
              testID={
                j === 0 ? `os-flow-source-${i}` : `os-flow-node-${j}-${i}`
              }
              tone={CHANNELS[i].tone}
              variant="node"
              selected={flow === i}
              onPress={() => onFlow(i)}
              onHoverIn={() => onFlow(i)}
              onFocus={() => onFlow(i)}
              accessibilityRole="button"
              accessibilityHint={`Inspect the ${CHANNELS[i].name} sample path`}
              style={{
                position: "absolute",
                left: `${(g.columns[j] / g.width) * 100}%`,
                top: g.rows[i] - cap,
                width: `${(g.nodeWidth / g.width) * 100}%`,
                height: g.nodeHeight,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 7 }}
              >
                {j === 0 && (
                  <Icon
                    name={["share-nodes", "envelope", "bag-shopping"][i]}
                    tone={CHANNELS[i].tone}
                    size={14}
                  />
                )}
                <View style={{ gap: 1 }}>
                  <Text
                    style={{
                      ...text,
                      fontSize: 12,
                      lineHeight: 15,
                      fontWeight: "700",
                    }}
                  >
                    {name}
                  </Text>
                  <Text style={{ ...muted, fontSize: 11, lineHeight: 16 }}>
                    {FLOW_DETAILS[i][j]}
                  </Text>
                </View>
              </View>
            </SatinControl>
          )),
        )}
      </View>
    </ScrollView>
  );
}

function LinearGradientBar({
  color,
  selected,
}: {
  color: string;
  selected: boolean;
}) {
  const id = color.slice(1);
  return (
    <Svg
      width="100%"
      height="100%"
      preserveAspectRatio="none"
      viewBox="0 0 30 100"
      aria-hidden
    >
      <Defs>
        <Gradient id={`cylinder-${id}`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={color} stopOpacity=".5" />
          <Stop offset=".16" stopColor={color} stopOpacity=".8" />
          <Stop offset=".34" stopColor={color} />
          <Stop offset=".52" stopColor={color} />
          <Stop offset=".78" stopColor={color} stopOpacity=".88" />
          <Stop offset="1" stopColor={color} stopOpacity=".45" />
        </Gradient>
        <RadialGradient id={`cap-${id}`} cx=".35" cy=".25" r=".8">
          <Stop offset="0" stopColor={color} />
          <Stop offset="1" stopColor={color} stopOpacity=".7" />
        </RadialGradient>
        <Gradient id={`satin-${id}`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#071449" stopOpacity=".15" />
          <Stop offset=".3" stopColor="#FFFFFF" stopOpacity=".16" />
          <Stop offset=".65" stopColor="#FFFFFF" stopOpacity="0" />
          <Stop offset="1" stopColor="#071449" stopOpacity=".24" />
        </Gradient>
      </Defs>
      <Ellipse cx="15" cy="94" rx="14" ry="5" fill={color} opacity=".5" />
      <Rect
        x="1"
        y="7"
        width="28"
        height="87"
        fill={`url(#cylinder-${id})`}
        opacity={selected ? 1 : 0.94}
      />
      <Rect x="1" y="7" width="28" height="87" fill={`url(#satin-${id})`} />
      <Ellipse
        cx="15"
        cy="7"
        rx="14"
        ry="5"
        fill={`url(#cap-${id})`}
        stroke="#FFFFFF"
        strokeOpacity=".17"
        strokeWidth=".5"
      />
      <Path
        d="M5 11 V91"
        stroke="#FFFFFF"
        strokeOpacity=".12"
        strokeWidth="1"
      />
    </Svg>
  );
}
function AtmosphericWaves({ banner = false }: { banner?: boolean }) {
  const t = useTokens();
  return (
    <View
      testID={banner ? "os-banner-waves" : "os-atmospheric-waves"}
      pointerEvents="none"
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        opacity: banner ? 0.32 : t.ground === "dark" ? 0.2 : 0.12,
      }}
    >
      <ResponsiveArt
        name="premium/os-flowing-satin"
        alt=""
        fit="cover"
        sizes="(max-width:767px) 640px, 1280px"
        style={{ width: "100%", height: "100%" }}
      />
    </View>
  );
}
