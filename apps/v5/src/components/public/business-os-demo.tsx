import { useState, type ReactNode } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  LinearGradient as Gradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";
import FontAwesome6 from "./font-awesome";
import { FONT_SANS } from "./ui";
import { useInView } from "./motion";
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
const SPARKS = [
  "M0 30 L12 26 24 29 36 16 48 20 60 10 72 14 84 5 96 8",
  "M0 32 L12 28 24 31 36 24 48 28 60 14 72 19 84 9 96 4",
  "M0 30 L12 32 24 20 36 25 48 16 60 20 72 10 84 14 96 3",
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
            fontSize: 12,
            lineHeight: 18,
            fontWeight: "700",
          }}
        >
          {title}
        </Text>
        {eyebrow && (
          <Text
            style={{
              fontFamily: FONT_SANS,
              fontSize: 9,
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
  const t = useTokens();
  const p = premiumTokens(t);
  const c = p.signals;
  const ink = p.signalInk;
  const [entered, setEntered] = useState(false);
  const chartRef = useInView(() => setEntered(true), { threshold: .1 });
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
    fontSize: 10,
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
      <View testID="os-toolbar">
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Icon name="layer-group" />
          <Text style={{ ...text, fontWeight: "700" }}>
            FlowSmartly <Text style={muted}>/ Business workspace</Text>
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
            <Pressable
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
            </Pressable>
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
          <View style={{ flexGrow: 1 }} />
          <View testID="os-sidebar-agent">
            <Icon name="wand-magic-sparkles" tone="lavender" size={23} />
            <Text style={{ ...text, fontWeight: "700" }}>
              A little intelligence.{"\n"}Everywhere.
            </Text>
            <Text style={muted}>
              Illustrative workspace. You approve every next move.
            </Text>
          </View>
        </View>
        <View
          testID="premium-dash-main"
          style={{ flex: 1, minWidth: 0, padding: 18, gap: 14 }}
        >
          <View testID="os-heading">
            <View style={{ gap: 3 }}>
              <Text
                style={{
                  ...text,
                  fontSize: 23,
                  lineHeight: 29,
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
            <Pressable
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
            </Pressable>
          </View>
          <View
            testID="premium-activity-tabs"
            style={{ flexDirection: "row", gap: 4 }}
            role="group"
            aria-label="Sample business activity"
          >
            {ACTIVITIES.map((v, i) => (
              <Pressable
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
              </Pressable>
            ))}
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
                      fontSize: 27,
                      lineHeight: 35,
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
                    </Defs>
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
              <ScrollView
                horizontal
                role="region"
                tabIndex={0}
                showsHorizontalScrollIndicator={false}
                accessibilityLabel="Illustrative channel flow diagram"
              >
                <View style={{ width: 560, height: 165 }}>
                  <Svg
                    width="560"
                    height="165"
                    viewBox="0 0 560 165"
                    accessibilityLabel="Sample signals flow from social email and store through content campaigns and customer journeys into the review queue"
                    role="img"
                  >
                    <Defs>
                      {CHANNELS.map((x, i) => (
                        <Gradient key={x.name} id={`flow-${i}`}>
                          <Stop
                            offset="0"
                            stopColor={c[x.tone]}
                            stopOpacity=".65"
                          />
                          <Stop
                            offset="1"
                            stopColor={c[CHANNELS[(i + 1) % 3].tone]}
                            stopOpacity=".32"
                          />
                        </Gradient>
                      ))}
                    </Defs>
                    {CHANNELS.flatMap((x, i) =>
                      [0, 1, 2].map((j) => (
                        <Path
                          key={`${i}-${j}`}
                          testID="os-sankey-stream"
                          d={`M88 ${34 + i * 55} C155 ${34 + i * 55} 170 ${34 + j * 55} 236 ${34 + j * 55} S385 ${34 + i * 55} 458 ${34 + i * 55}`}
                          stroke={`url(#flow-${i})`}
                          strokeWidth={flow === i ? 11 - j * 2 : 6 - j}
                          opacity={flow === i ? 0.85 : 0.35}
                          fill="none"
                        />
                      )),
                    )}
                    {[24, 79, 134].flatMap((y, i) => [
                      <Rect
                        key={`l${i}`}
                        x="0"
                        y={y - 5}
                        width="88"
                        height="30"
                        rx="7"
                        fill={hexToRgba(c[CHANNELS[i].tone], 0.2)}
                        stroke={hexToRgba(c[CHANNELS[i].tone], 0.4)}
                      />,
                      <Rect
                        key={`c${i}`}
                        x="236"
                        y={y - 5}
                        width="90"
                        height="30"
                        rx="7"
                        fill={hexToRgba(c[CHANNELS[(i + 1) % 3].tone], 0.25)}
                      />,
                      <Rect
                        key={`r${i}`}
                        x="458"
                        y={y - 5}
                        width="100"
                        height="30"
                        rx="7"
                        fill={hexToRgba(c[CHANNELS[i].tone], 0.25)}
                      />,
                    ])}
                  </Svg>
                  {[
                    ["Social", "Creative", "Review"],
                    ["Email", "Campaigns", "Approval"],
                    ["Store", "Journeys", "Outcomes"],
                  ].flatMap((row, i) =>
                    row.map((name, j) => (
                      <View
                        key={name}
                        pointerEvents="none"
                        style={{
                          position: "absolute",
                          left: [0, 236, 458][j],
                          top: 19 + i * 55,
                          width: j === 2 ? 100 : 90,
                          height: 30,
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Text
                          style={{ ...text, fontSize: 10, fontWeight: "700" }}
                        >
                          {name}
                        </Text>
                      </View>
                    )),
                  )}
                </View>
              </ScrollView>
              <View style={{ flexDirection: "row", gap: 7, flexWrap: "wrap" }}>
                {CHANNELS.map((ch, i) => (
                  <Pressable
                    key={ch.name}
                    accessibilityRole="button"
                    aria-pressed={flow === i}
                    accessibilityLabel={`Inspect ${ch.name} sample flow`}
                    onPress={() => setFlow(i)}
                    onHoverIn={() => setFlow(i)}
                    onFocus={() => setFlow(i)}
                    style={{
                      flexDirection: "row",
                      gap: 6,
                      alignItems: "center",
                      paddingHorizontal: 9,
                      minHeight: 32,
                      borderRadius: 8,
                      borderWidth: 1,
                      borderColor: flow === i ? ink[ch.tone] : p.materials.edge,
                    }}
                  >
                    <Icon name={ch.icon} tone={ch.tone} size={11} />
                    <Text style={muted}>{ch.name}</Text>
                  </Pressable>
                ))}
              </View>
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
                  height: 185,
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
                      accessibilityLabel={`${["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][i]}: ${v} sample prepared actions`}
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
                      <View
                        testID="os-gradient-bar"
                        style={{
                          width: "100%",
                          height: `${v * .8}%`,
                          borderRadius: 7,
                          overflow: "hidden",
                          borderWidth: 1,
                          borderColor: hexToRgba(c[tone], 0.5),
                        }}
                      >
                        <LinearGradientBar
                          color={c[tone]}
                          selected={day === i}
                        />
                      </View>
                      <Text style={{ ...muted, fontSize: 9 }}>
                        {["M", "T", "W", "T", "F", "S", "S"][i]}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text
                testID="os-bar-tooltip"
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
                    width: 132,
                    height: 132,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Svg
                    width="132"
                    height="132"
                    viewBox="0 0 132 132"
                    style={{ position: "absolute" }}
                    aria-hidden
                  >
                    {[8, 0].flatMap((shift) =>
                      [0, 1, 2].map((n) => (
                        <Circle
                          key={`${shift}-${n}`}
                          cx="66"
                          cy={64 + shift}
                          r="45"
                          fill="none"
                          stroke={[c.turquoise, c.lavender, c.champagne][n]}
                          strokeOpacity={shift ? 0.25 : 1}
                          strokeWidth="23"
                          strokeDasharray={`${[112, 90, 73][n]} 283`}
                          strokeDashoffset={-[0, 116, 210][n]}
                          rotation="-90"
                          origin={`66,${64 + shift}`}
                        />
                      )),
                    )}
                  </Svg>
                  <Text style={{ ...text, fontSize: 17, fontWeight: "700" }}>
                    100%
                  </Text>
                  <Text style={{ ...muted, fontSize: 9 }}>sample mix</Text>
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
                    paddingVertical: 9,
                    borderTopWidth: 1,
                    borderColor: p.materials.edge,
                  }}
                >
                  <Icon name={v.icon} tone={v.tone} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={text}>{v.name}</Text>
                    <Text style={{ ...muted, fontSize: 9 }}>{v.status}</Text>
                  </View>
                  <View
                    style={{
                      width: 58,
                      height: 5,
                      borderRadius: 4,
                      backgroundColor: p.soft,
                    }}
                  >
                    <View
                      style={{
                        width: `${v.level}%`,
                        height: 5,
                        borderRadius: 4,
                        backgroundColor: c[v.tone],
                      }}
                    />
                  </View>
                </View>
              ))}
              {!platforms.length && (
                <Text style={muted}>No sample connections match.</Text>
              )}
              <Text style={{ ...muted, fontSize: 9 }}>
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
                    width: 100,
                    height: 100,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Svg
                    width="100"
                    height="100"
                    viewBox="0 0 100 100"
                    style={{ position: "absolute" }}
                    aria-hidden
                  >
                    {[0, 1, 2].map((n) => (
                      <Circle
                        key={n}
                        cx="50"
                        cy="50"
                        r={43 - n * 8}
                        stroke={[c.turquoise, c.coral, c.champagne][n]}
                        strokeWidth="4"
                        fill="none"
                        strokeDasharray={`${[210, 155, 122][n] + active * 5} 290`}
                        rotation="-90"
                        origin="50,50"
                      />
                    ))}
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
              <Pressable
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
              </Pressable>
            </Panel>
          </View>
          <View testID="premium-agent-insight">
            <View testID="os-insight-icon">
              <Icon name="wand-magic-sparkles" tone="lavender" size={22} />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ ...label, color: ink.lavender }}>
                FLOWAGENT · YOUR NEXT MOVE
              </Text>
              <Text testID="dashboard-insight" style={text}>
                {a.insight}
              </Text>
              <Text style={muted}>
                Review the prepared work. You remain in control.
              </Text>
            </View>
            <View testID="os-mini-workflow">
              {["Goal", "Create", "Review"].map((v, i) => (
                <View
                  key={v}
                  style={{ flexDirection: "row", alignItems: "center", gap: 7 }}
                >
                  <View
                    style={{
                      width: 5,
                      height: 5,
                      borderRadius: 4,
                      backgroundColor: [c.champagne, c.turquoise, c.lavender][
                        i
                      ],
                    }}
                  />
                  <Text style={muted}>{v}</Text>
                  {i < 2 && <Text style={muted}>›</Text>}
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

function LinearGradientBar({
  color,
  selected,
}: {
  color: string;
  selected: boolean;
}) {
  return (
    <Svg
      width="100%"
      height="100%"
      preserveAspectRatio="none"
      viewBox="0 0 30 100"
      aria-hidden
    >
      <Defs>
        <Gradient id={`bar-${color.slice(1)}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={color} />
          <Stop offset="1" stopColor={color} stopOpacity=".27" />
        </Gradient>
      </Defs>
      <Rect
        width="30"
        height="100"
        rx="4"
        fill={`url(#bar-${color.slice(1)})`}
        opacity={selected ? 1 : 0.8}
      />
      <Path d="M3 4 H27" stroke="#FFFFFF" strokeOpacity=".3" strokeWidth="1" />
    </Svg>
  );
}
