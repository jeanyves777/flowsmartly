/** Home-only illustrative product compositions. No live generation or workflow calls. */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Platform, Text, TextInput, View, type ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";
import { ResponsiveArt, PhoneCallFilm, IllustrativeFilm } from "./media";
import {
  useSceneVisible,
  useReducedMotion,
  usePublicMotionPaused,
} from "./motion";
import { SatinControl } from "./ui";
import { PremiumIcon as Icon, usePremiumDesign } from "./premium-primitives";
import { hexToRgba } from "@/theme/tokens";

function Stage({
  children,
  id,
  style,
  paused = false,
}: {
  children: ReactNode;
  id: string;
  style?: ViewStyle;
  paused?: boolean;
}) {
  const ref = useRef<unknown>(null);
  const visible = useSceneVisible(ref);
  return (
    <View
      ref={ref as never}
      testID={id}
      {...(Platform.OS === "web"
        ? {
            dataSet: {
              storyActive: visible ? "true" : "false",
              storyPaused: paused ? "true" : "false",
            },
          }
        : {})}
      style={[{ position: "relative", width: "100%", minWidth: 0 }, style]}
    >
      {children}
    </View>
  );
}
function Surface({
  children,
  style,
  id,
}: {
  children: ReactNode;
  style?: ViewStyle;
  id?: string;
}) {
  const { t, p } = usePremiumDesign();
  return (
    <View
      testID={id}
      style={[
        {
          backgroundColor: hexToRgba(t.surfaceRaised, 0.96),
          borderColor: p.line,
          borderWidth: 1,
          borderRadius: 18,
          padding: 16,
          gap: 10,
          boxShadow: `0 16px 38px ${hexToRgba(p.navy, 0.13)}`,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
function Eyebrow({ children }: { children: ReactNode }) {
  const { s } = usePremiumDesign();
  return (
    <Text style={[s.note, { fontWeight: "700", letterSpacing: 0.8 }]}>
      {children}
    </Text>
  );
}
function Chip({
  children,
  tone = "turquoise",
}: {
  children: ReactNode;
  tone?: "turquoise" | "lavender" | "champagne" | "coral";
}) {
  const { s, p, t } = usePremiumDesign();
  return (
    <View
      style={{
        paddingHorizontal: 9,
        paddingVertical: 6,
        borderRadius: 9,
        backgroundColor: t.surfaceRaised,
        borderWidth: 1,
        borderColor: hexToRgba(p.signals[tone], 0.24),
      }}
    >
      <Text style={[s.note, { color: p.signalInk[tone], fontWeight: "600" }]}>
        {children}
      </Text>
    </View>
  );
}
/** An editable prompt whose demo action changes local presentation only. */
function Prompt({
  suggestion,
  onAdvance,
  id,
}: {
  suggestion: string;
  onAdvance: () => void;
  id: string;
}) {
  const { s, t, p } = usePremiumDesign();
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  return (
    <Surface
      id={id}
      style={{
        padding: 12,
        borderRadius: 18,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        borderColor: hexToRgba(p.signals.lavender, 0.42),
      }}
    >
      <Icon name="wand-magic-sparkles" size={16} />
      <View
        style={{
          flex: 1,
          minWidth: 0,
          justifyContent: "center",
          minHeight: 44,
        }}
      >
        <TextInput
          accessibilityLabel="Edit illustrative product prompt"
          value={value}
          onChangeText={setValue}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Describe your next idea…"
          placeholderTextColor={t.textMuted}
          style={{ ...s.caption, color: t.text, minHeight: 44, padding: 0 }}
        />
        {!value && !focused && (
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              inset: 0,
              backgroundColor: t.surfaceRaised,
              justifyContent: "center",
              overflow: "hidden",
            }}
          >
            <Text
              testID="story-prompt-typing"
              numberOfLines={1}
              style={{ ...s.caption, color: t.text }}
            >
              {suggestion}
            </Text>
          </View>
        )}
      </View>
      <SatinControl
        variant="agent"
        shape="circle"
        accessibilityRole="button"
        accessibilityLabel="Advance illustrative preview"
        onPress={onAdvance}
        style={{
          width: 44,
          height: 44,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon name="arrow-right" color="#FFFFFF" size={16} />
      </SatinControl>
    </Surface>
  );
}
function Wave({ light = false }: { light?: boolean }) {
  const { p } = usePremiumDesign();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
        height: 65,
        overflow: "hidden",
      }}
    >
      {Array.from({ length: 28 }, (_, i) => (
        <View
          testID="story-audio-bar"
          key={i}
          style={{
            width: 4,
            borderRadius: 3,
            height: 12 + Math.abs(Math.sin(i * 0.8) * Math.cos(i * 0.21)) * 48,
            backgroundColor: light
              ? p.buttonInk
              : i % 4 === 0
                ? p.signals.champagne
                : p.signals.turquoise,
            opacity: 0.8,
          }}
        />
      ))}
    </View>
  );
}

export function CampaignProductScene({
  channel,
  onChannel,
}: {
  channel: string;
  onChannel: (name: string) => void;
}) {
  const { s, l, t, p } = usePremiumDesign();
  const [scheduled, setScheduled] = useState(false);
  const [sample, setSample] = useState(0);
  const channels = ["Social", "Email", "SMS", "WhatsApp", "Ads"];
  return (
    <Stage id="story-campaign" style={{ flex: 1 }}>
      <View
        style={{
          flexDirection: "row",
          gap: 6,
          flexWrap: "wrap",
          marginBottom: 18,
        }}
      >
        {channels.map((name, i) => (
          <SatinControl
            key={name}
            variant="chip"
            tone={
              ["turquoise", "lavender", "champagne", "emerald", "coral"][
                i
              ] as "turquoise"
            }
            selected={channel === name}
            accessibilityRole="button"
            onPress={() => onChannel(name)}
            style={{
              minHeight: 44,
              paddingHorizontal: 13,
              justifyContent: "center",
            }}
          >
            <Text style={{ ...s.caption, color: t.text, fontWeight: "600" }}>
              {name}
            </Text>
          </SatinControl>
        ))}
      </View>
      <View
        style={{
          position: "relative",
          paddingTop: 42,
          paddingRight: l.isPhone ? 8 : 28,
          paddingBottom: 24,
        }}
      >
        <Surface
          id="story-campaign-plan"
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            left: 26,
            height: 120,
            transform: [{ rotate: "3deg" }],
            backgroundColor: hexToRgba(p.signals.turquoise, 0.16),
          }}
        >
          <Eyebrow>SPRING / CAMPAIGN WORKSPACE</Eyebrow>
        </Surface>
        <Surface
          id="premium-channel-preview"
          style={{ gap: 12, padding: l.isPhone ? 16 : 22 }}
        >
          <View style={[s.between, { gap: 10 }]}>
            <View style={[s.row, { gap: 8 }]}>
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: p.soft,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ ...s.caption, fontWeight: "700" }}>N</Text>
              </View>
              <View>
                <Text style={{ ...s.caption, fontWeight: "700" }}>
                  NOVA / STUDIO
                </Text>
                <Text style={s.note}>{channel} · Sample campaign</Text>
              </View>
            </View>
            <Icon name="ellipsis" />
          </View>
          {channel === "Email" && (
            <Text style={s.note}>TO · SAMPLE CONSENTED AUDIENCE</Text>
          )}
          {["Social", "Ads", "Email"].includes(channel) ? (
            <>
              <View
                style={{
                  height: l.isPhone ? 255 : 315,
                  borderRadius: 12,
                  overflow: "hidden",
                }}
              >
                <IllustrativeFilm
                  name={
                    sample
                      ? "premium/motion-website"
                      : "premium/motion-campaign"
                  }
                  posterName={`premium/${sample ? "story-founder" : "story-product"}`}
                  loop={!sample}
                  fit="cover"
                  alt={
                    sample
                      ? "Original AI-generated fictional founder in a sunlit creative studio"
                      : "Original AI-generated blue reusable bottle and ceramic cup campaign photograph"
                  }
                  style={{ width: "100%", height: "100%" }}
                />
                <View style={{ position: "absolute", left: 14, top: 14 }}>
                  <Chip tone="champagne">
                    {channel === "Ads"
                      ? "Ad creative · Draft"
                      : "Spring edit / 01"}
                  </Chip>
                </View>
              </View>
              <View style={[s.row, { gap: 14 }]}>
                <Icon name="heart" size={17} />
                <Icon name="comment" size={17} />
                <Icon name="paper-plane" size={17} />
                <View style={{ marginLeft: "auto" }}>
                  <Icon name="bookmark" size={16} />
                </View>
              </View>
              <Text style={{ ...s.text, fontWeight: "700" }}>
                A little more everyday possibility.
              </Text>
              <Text style={s.caption}>
                Thoughtfully made. Beautifully useful. Meet the new spring edit.
              </Text>
            </>
          ) : (
            <View style={{ gap: 16, paddingVertical: 28 }}>
              <Eyebrow>CONSENTED AUDIENCE / DRAFT</Eyebrow>
              <View
                style={{
                  backgroundColor: p.soft,
                  padding: 18,
                  borderRadius: 17,
                  borderBottomLeftRadius: 4,
                }}
              >
                <Text style={s.small}>
                  NOVA / STUDIO: The spring edit is here. Explore your new
                  everyday essentials. Reply STOP to opt out.
                </Text>
              </View>
              <Text style={s.note}>
                Sample {channel} message. Consent and opt-out checks apply.
              </Text>
            </View>
          )}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              borderTopWidth: 1,
              borderColor: p.line,
              paddingTop: 12,
            }}
          >
            <Icon name="circle-check" size={14} />
            <Text style={s.note}>Prepared for review · Demonstration</Text>
          </View>
        </Surface>
        <Surface
          id="story-campaign-schedule"
          style={{
            marginTop: -8,
            marginLeft: l.isPhone ? 16 : 40,
            marginRight: l.isPhone ? 0 : -18,
            transform: [{ rotate: "1deg" }],
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
          }}
        >
          <View
            style={{
              width: 44,
              height: 48,
              borderRadius: 10,
              backgroundColor: p.soft,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Text style={s.note}>APR</Text>
            <Text style={{ ...s.text, fontWeight: "700" }}>18</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ ...s.caption, fontWeight: "700" }}>
              {scheduled
                ? "Sample slot selected"
                : "Your campaign, coordinated."}
            </Text>
            <Text style={s.note}>
              Social + email · Review before publishing
            </Text>
          </View>
          <SatinControl
            accessibilityRole="button"
            accessibilityLabel="Select sample schedule"
            onPress={() => setScheduled((v) => !v)}
            variant="icon"
            style={{
              width: 44,
              height: 44,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name={scheduled ? "check" : "calendar-days"} size={16} />
          </SatinControl>
        </Surface>
      </View>
      <Prompt
        id="story-campaign-prompt"
        suggestion="Prepare a campaign for our spring edit"
        onAdvance={() => setSample((v) => 1 - v)}
      />
      <Text style={[s.note, { marginTop: 10, color: p.buttonInk }]}>
        Illustrative content · Nothing is scheduled or published.
      </Text>
    </Stage>
  );
}

export function PhoneProductScene({
  stage,
  playing,
  motionPaused,
  onStart,
  onEnd,
}: {
  stage: number;
  playing: boolean;
  motionPaused: boolean;
  onStart: () => void;
  onEnd: () => void;
}) {
  const { s, l, p } = usePremiumDesign();
  const [phase, setPhase] = useState(2);
  const [dialpad, setDialpad] = useState(false);
  const [digits, setDigits] = useState("2025550148");
  const [muted, setMuted] = useState(false);
  const state = stage === 0 ? phase : stage;
  const labels = ["Call preview", "Dialing…", "Connected", "Call complete"];
  return (
    <Stage
      id="story-phone"
      style={{
        minHeight: l.isPhone ? 730 : 810,
        alignItems: "center",
        justifyContent: "center",
        paddingTop: 28,
        paddingBottom: 40,
      }}
    >
      <View
        testID="phone-light-field"
        pointerEvents="none"
        style={{ position: "absolute", inset: 0 }}
      />
      <View
        testID="premium-phone-device"
        style={{
          width: l.isPhone ? 300 : 350,
          height: l.isPhone ? 650 : 750,
          borderRadius: 47,
          padding: 7,
          backgroundColor: p.navy,
          position: "relative",
        }}
      >
        <View
          testID="phone-volume-rocker"
          style={{
            position: "absolute",
            left: -4,
            top: 130,
            width: 4,
            height: 58,
            borderRadius: 3,
            backgroundColor: p.signalInk.champagne,
          }}
        />
        <View
          style={{
            position: "absolute",
            right: -4,
            top: 160,
            width: 4,
            height: 74,
            borderRadius: 3,
            backgroundColor: p.signalInk.champagne,
          }}
        />
        <View
          testID="phone-screen"
          style={{
            flex: 1,
            borderRadius: 40,
            overflow: "hidden",
            backgroundColor: p.navy,
          }}
        >
          <PhoneCallFilm
            paused={motionPaused || (stage !== 0 && (!playing || stage === 3))}
            resetOnDial={stage === 1}
            onPhase={setPhase}
            loop={stage === 0}
          />
          <View
            testID="phone-screen-light"
            pointerEvents="none"
            style={{ position: "absolute", inset: 0 }}
          />
          <View
            style={{
              position: "absolute",
              top: 15,
              left: 21,
              right: 21,
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text style={{ ...s.note, color: p.buttonInk, fontWeight: "700" }}>
              9:41
            </Text>
            <View
              style={{
                width: 90,
                height: 25,
                borderRadius: 20,
                backgroundColor: p.navy,
                position: "absolute",
                left: "50%",
                marginLeft: -45,
                top: -8,
              }}
            />
            <View style={{ flexDirection: "row", gap: 5 }}>
              <Icon name="signal" color={p.buttonInk} size={10} />
              <Icon name="wifi" color={p.buttonInk} size={10} />
              <Icon name="battery-full" color={p.buttonInk} size={13} />
            </View>
          </View>
          <View
            style={{
              position: "absolute",
              top: 63,
              left: 20,
              right: 20,
              alignItems: "center",
              gap: 6,
            }}
          >
            <Text
              style={{
                ...s.note,
                color: p.buttonInk,
                fontWeight: "700",
                letterSpacing: 1,
              }}
            >
              FLOWAGENT / CALL DEMO
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 15,
                backgroundColor: hexToRgba(p.navy, 0.7),
              }}
            >
              <View
                testID="story-call-indicator"
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 4,
                  backgroundColor:
                    state === 1 ? p.signals.champagne : p.signals.turquoise,
                }}
              />
              <Text
                testID="phone-live-state"
                accessibilityLiveRegion={stage === 0 ? "none" : "polite"}
                style={{ ...s.note, color: p.buttonInk }}
              >
                {labels[state]} · Simulation
              </Text>
            </View>
          </View>
          <View
            testID="phone-call-overlay"
            style={{
              position: "absolute",
              bottom: 21,
              left: 18,
              right: 18,
              alignItems: "center",
              gap: 12,
            }}
          >
            {dialpad ? (
              <View style={{ width: "100%", gap: 8 }}>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
                >
                  <Text
                    testID="phone-dial-number"
                    numberOfLines={1}
                    style={{
                      ...s.text,
                      flex: 1,
                      minWidth: 0,
                      fontSize: 18,
                      color: p.buttonInk,
                      textAlign: "center",
                      letterSpacing: 1,
                    }}
                  >
                    {digits || "Enter sample digits"}
                  </Text>
                  <SatinControl
                    accessibilityRole="button"
                    accessibilityLabel="Hide sample dial pad"
                    onPress={() => setDialpad(false)}
                    variant="icon"
                    shape="circle"
                    style={{
                      width: 44,
                      height: 44,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon name="chevron-down" color={p.buttonInk} size={16} />
                  </SatinControl>
                </View>
                <View
                  style={{
                    flexDirection: "row",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    gap: 7,
                  }}
                >
                  {[
                    "1",
                    "2",
                    "3",
                    "4",
                    "5",
                    "6",
                    "7",
                    "8",
                    "9",
                    "*",
                    "0",
                    "#",
                  ].map((d) => (
                    <SatinControl
                      key={d}
                      accessibilityRole="button"
                      accessibilityLabel={`Sample dial digit ${d}`}
                      onPress={() => setDigits((v) => (v + d).slice(-15))}
                      shape="circle"
                      variant="secondary"
                      style={{
                        width: 54,
                        height: 44,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Text
                        style={{ ...s.text, color: p.buttonInk, fontSize: 20 }}
                      >
                        {d}
                      </Text>
                    </SatinControl>
                  ))}
                </View>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "center",
                    gap: 10,
                  }}
                >
                  <SatinControl
                    accessibilityRole="button"
                    accessibilityLabel="Delete sample dial digit"
                    onPress={() => setDigits((v) => v.slice(0, -1))}
                    variant="icon"
                    style={{
                      width: 44,
                      height: 44,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon name="delete-left" color={p.buttonInk} size={16} />
                  </SatinControl>
                  <SatinControl
                    accessibilityRole="button"
                    accessibilityLabel="Call demo — start simulated phone call"
                    onPress={() => {
                      setDialpad(false);
                      onStart();
                    }}
                    variant="agent"
                    style={{
                      minHeight: 44,
                      paddingHorizontal: 18,
                      justifyContent: "center",
                    }}
                  >
                    <Text
                      style={{
                        ...s.caption,
                        color: p.buttonInk,
                        fontWeight: "700",
                      }}
                    >
                      Call demo
                    </Text>
                  </SatinControl>
                </View>
              </View>
            ) : (
              <>
                <Text
                  style={{
                    ...s.h3,
                    color: p.buttonInk,
                    fontSize: 28,
                    lineHeight: 34,
                    textAlign: "center",
                  }}
                >
                  {stage === 3 ? "The next step, captured" : "Sample caller"}
                </Text>
                <Text
                  style={{ ...s.note, color: p.buttonInk, textAlign: "center" }}
                >
                  {stage === 3
                    ? "Summary prepared for your review"
                    : state === 1
                      ? `${digits} · Example digits`
                      : "In-call preview · Original generated footage"}
                </Text>
                <View
                  testID="phone-voice-activity"
                  style={{ height: 65, justifyContent: "center" }}
                >
                  <Wave light />
                </View>
                <View
                  style={{
                    flexDirection: "row",
                    gap: 20,
                    alignItems: "center",
                  }}
                >
                  <View style={{ alignItems: "center", gap: 6 }}>
                    <SatinControl
                      accessibilityRole="button"
                      accessibilityLabel="Toggle illustrative microphone"
                      aria-pressed={muted}
                      onPress={() => setMuted((v) => !v)}
                      shape="circle"
                      variant="icon"
                      style={{
                        width: 48,
                        height: 48,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Icon
                        name={muted ? "microphone-slash" : "microphone"}
                        color={p.buttonInk}
                        size={18}
                      />
                    </SatinControl>
                    <Text style={{ ...s.note, color: p.buttonInk }}>Mute</Text>
                  </View>
                  <View style={{ alignItems: "center", gap: 6 }}>
                    <SatinControl
                      accessibilityRole="button"
                      accessibilityLabel="Open sample dial pad"
                      onPress={() => setDialpad(true)}
                      shape="circle"
                      variant="icon"
                      style={{
                        width: 48,
                        height: 48,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Icon name="grip" color={p.buttonInk} size={18} />
                    </SatinControl>
                    <Text style={{ ...s.note, color: p.buttonInk }}>
                      Keypad
                    </Text>
                  </View>
                  <View style={{ alignItems: "center", gap: 6 }}>
                    <SatinControl
                      accessibilityRole="button"
                      accessibilityLabel={
                        stage === 3
                          ? "Replay simulated phone call"
                          : "End simulated phone call"
                      }
                      onPress={stage === 3 ? onStart : onEnd}
                      tone="coral"
                      shape="circle"
                      variant="icon"
                      style={{
                        width: 52,
                        height: 52,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Icon name="phone-slash" color={p.buttonInk} size={20} />
                    </SatinControl>
                    <Text style={{ ...s.note, color: p.buttonInk }}>
                      {stage === 3 ? "Replay" : "End"}
                    </Text>
                  </View>
                </View>
              </>
            )}
            <Text
              style={{
                ...s.note,
                color: p.buttonInk,
                fontSize: 10,
                textAlign: "center",
              }}
            >
              Illustrative footage · No real connection
            </Text>
          </View>
        </View>
      </View>
      {stage === 3 && (
        <View
          testID="phone-summary-chip"
          style={{
            marginTop: 20,
            flexDirection: "row",
            gap: 8,
            alignItems: "center",
            padding: 12,
            borderRadius: 14,
            backgroundColor: p.materials.glass,
            borderWidth: 1,
            borderColor: p.line,
          }}
        >
          <Icon name="circle-check" size={15} />
          <Text style={s.caption}>
            Sample summary + follow-up ready to review
          </Text>
        </View>
      )}
      <Text style={[s.note, { marginTop: 22, textAlign: "center" }]}>
        Demo only · No real calls or customer credits used.
      </Text>
    </Stage>
  );
}

export function OrchestrationProductScene() {
  const { s, l, p } = usePremiumDesign();
  const [step, setStep] = useState(0);
  const tasks = [
    ["Creative", "Prepare the assets", "images"],
    ["Campaign", "Coordinate channels", "bullhorn"],
    ["Approval", "Review every next move", "circle-check"],
  ];
  return (
    <Stage
      id="story-orchestration"
      style={{ flex: 1, minHeight: l.isPhone ? 565 : 580 }}
    >
      <View style={{ position: "absolute", inset: 0, opacity: 0.18 }}>
        <ResponsiveArt
          name="premium/os-flowing-satin"
          alt=""
          fit="cover"
          style={{ width: "100%", height: "100%" }}
        />
      </View>
      <Svg
        width="100%"
        height="370"
        viewBox="0 0 500 370"
        preserveAspectRatio="none"
        aria-hidden
        style={{ position: "absolute", top: 30 }}
      >
        <Path
          testID="story-connection-path"
          d="M110 90 C110 175 240 100 250 185 S390 215 395 90 M250 185 C250 230 245 240 250 285"
          stroke={p.signals.turquoise}
          strokeWidth="2"
          strokeOpacity=".55"
          fill="none"
        />
      </Svg>
      <View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 118,
          height: 230,
        }}
        testID="story-orchestration-orb"
      >
        <IllustrativeFilm
          name="premium/motion-coordination"
          posterName="premium/automation-orbit"
          softEdges
          fit="contain"
          alt="FlowAgent coordinating sample tasks"
          sizes="240px"
          style={{ width: "100%", height: "100%" }}
        />
      </View>
      {tasks.map(([title, description, icon], i) => (
        <Surface
          key={title}
          id={`story-task-${i}`}
          style={{
            position: "absolute",
            width: i === 2 ? "64%" : "46%",
            left: i === 0 ? "0%" : i === 1 ? "54%" : "18%",
            top: i === 2 ? 315 : 42,
            padding: l.isPhone ? 12 : 16,
            borderColor: hexToRgba(
              p.signals[
                i === 0 ? "lavender" : i === 1 ? "turquoise" : "champagne"
              ],
              step === i ? 0.65 : 0.2,
            ),
          }}
        >
          <SatinControl
            variant="navigation"
            selected={step === i}
            accessibilityRole="button"
            accessibilityLabel={`Inspect sample ${title} stage`}
            onPress={() => setStep(i)}
            style={{
              minHeight: 44,
              gap: 8,
              flexDirection: "row",
              alignItems: "center",
              padding: 8,
            }}
          >
            <Icon name={icon} size={17} />
            <Text style={{ ...s.caption, fontWeight: "700" }}>{title}</Text>
          </SatinControl>
          <Text style={s.note}>{description}</Text>
          <Text style={{ ...s.note, color: p.signalInk.turquoise }}>
            {step === i ? "In preview" : "Ready to coordinate"}
          </Text>
        </Surface>
      ))}
      <View style={{ position: "absolute", bottom: 0, left: 0, right: 0 }}>
        <Prompt
          id="story-orchestration-prompt"
          suggestion="Prepare my next launch, step by step"
          onAdvance={() => setStep((v) => (v + 1) % 3)}
        />
        <Text style={[s.note, { marginTop: 8, textAlign: "center" }]}>
          Sample coordination · You approve every next move.
        </Text>
      </View>
    </Stage>
  );
}

export function CommerceProductScene({ active }: { active: string }) {
  const { s, l, p } = usePremiumDesign();
  const [template, setTemplate] = useState(0);
  const [buildStep, setBuildStep] = useState(2);
  const reduced = useReducedMotion();
  const motionPaused = usePublicMotionPaused();
  useEffect(() => {
    if (reduced || motionPaused || buildStep === 2) return;
    const id = setTimeout(() => setBuildStep((v) => v + 1), 850);
    return () => clearTimeout(id);
  }, [buildStep, reduced, motionPaused]);
  const advancePreview = () => {
    if (reduced || motionPaused) {
      setBuildStep((v) => (v + 1) % 3);
      if (buildStep === 2) setTemplate((v) => 1 - v);
    } else {
      setTemplate((v) => 1 - v);
      setBuildStep(0);
    }
  };

  const isShop = active === "FlowShop";
  const isSite = active === "Websites & SEO";
  const isList = active === "ListSmartly";
  return (
    <Stage
      id="premium-commerce-scene"
      style={{
        flex: 1,
        minHeight: l.isPhone ? 570 : 650,
        paddingTop: 58,
        paddingBottom: 12,
      }}
    >
      {[1, 0].map((n) => (
        <View
          testID="story-template-back"
          key={n}
          style={{
            position: "absolute",
            top: 12 + n * 19,
            left: 14 + n * 12,
            right: 14 + n * 12,
            height: 320,
            borderWidth: 1,
            borderColor: p.line,
            borderRadius: 18,
            overflow: "hidden",
            transform: [{ rotate: n ? "-3deg" : "3deg" }],
            backgroundColor: p.soft,
          }}
        >
          <ResponsiveArt
            name={`premium/${n ? "story-product" : "story-founder"}`}
            alt=""
            fit="cover"
            style={{ width: "100%", height: "100%", opacity: 0.45 }}
          />
        </View>
      ))}
      <Surface
        id="story-site-browser"
        style={{ padding: 0, overflow: "hidden", borderRadius: 18 }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            padding: 12,
            borderBottomWidth: 1,
            borderColor: p.line,
          }}
        >
          {[0, 1, 2].map((n) => (
            <View
              key={n}
              style={{
                width: 6,
                height: 6,
                borderRadius: 4,
                backgroundColor: p.line,
              }}
            />
          ))}
          <Text style={[s.note, { marginLeft: 8 }]}>
            {isShop
              ? "nova.flowshop.demo"
              : isSite
                ? "nova-studio.example"
                : isList
                  ? "Local presence / Sample business"
                  : "Customer workspace / Sample data"}
          </Text>
        </View>
        {(isShop || isSite) && (
          <View
            testID="story-build-progress"
            accessibilityLiveRegion="polite"
            style={{
              paddingHorizontal: 12,
              paddingVertical: 8,
              flexDirection: "row",
              gap: 6,
              alignItems: "center",
            }}
          >
            <Text style={s.note}>Preview animation</Text>
            {["Layout", "Content", "Review"].map((label, i) => (
              <View
                key={label}
                style={{
                  padding: 5,
                  borderRadius: 7,
                  backgroundColor: i === buildStep ? p.soft : undefined,
                }}
              >
                <Text
                  style={{
                    ...s.note,
                    fontWeight: i === buildStep ? "700" : "400",
                  }}
                >
                  {label}
                  {i < buildStep ? " ✓" : ""}
                </Text>
              </View>
            ))}
          </View>
        )}
        {isShop || isSite ? (
          <View
            style={{ height: l.isPhone ? 330 : 400, backgroundColor: p.navy }}
          >
            <IllustrativeFilm
              name={
                (isShop ? !template : template)
                  ? "premium/motion-campaign"
                  : "premium/motion-website"
              }
              posterName={`premium/${isShop ? (template ? "story-founder" : "story-product") : template ? "story-product" : "story-founder"}`}
              loop={Boolean(isShop ? !template : template)}
              alt={
                isShop
                  ? "Original campaign product media in a fictional storefront"
                  : "Original fictional founder media in a website preview"
              }
              fit="cover"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
              }}
            />
            <View
              style={{
                position: "absolute",
                inset: 0,
                backgroundColor: hexToRgba(p.navy, 0.52),
              }}
            />
            <View
              testID="story-builder-content"
              style={{
                padding: 18,
                gap: 24,
                opacity:
                  !reduced && !motionPaused && buildStep === 0 ? 0.22 : 1,
              }}
            >
              <View style={[s.between, { gap: 8 }]}>
                <Text
                  style={{
                    ...s.caption,
                    color: "#FFFFFF",
                    fontWeight: "700",
                    letterSpacing: 1,
                  }}
                >
                  NOVA / STUDIO
                </Text>
                <Text style={{ ...s.note, color: "#FFFFFF" }}>
                  {isShop ? "Collection  /  About" : "Our studio  /  Contact"}
                </Text>
              </View>
              <View style={{ marginTop: 20, gap: 14, maxWidth: "85%" }}>
                <Text
                  style={{
                    ...s.h3,
                    color: "#FFFFFF",
                    fontSize: l.isPhone ? 34 : 46,
                    lineHeight: l.isPhone ? 38 : 50,
                  }}
                >
                  {isShop
                    ? template
                      ? "Designed for\nyour everyday."
                      : "Everyday,\nelevated."
                    : template
                      ? "Made for\nyour next chapter."
                      : "Ideas deserve\na beautiful home."}
                </Text>
                <Text style={{ ...s.caption, color: "#FFFFFF" }}>
                  A fictional brand. A real sense of possibility.
                </Text>
                <SatinControl
                  variant="secondary"
                  accessibilityRole="button"
                  accessibilityLabel={`${isShop ? "Explore the edit" : "Meet the studio"} — inspect sample site composition`}
                  onPress={() => setTemplate((v) => 1 - v)}
                  style={{
                    alignSelf: "flex-start",
                    minHeight: 44,
                    borderRadius: 20,
                    padding: 10,
                  }}
                >
                  <Text style={{ ...s.note, color: p.navy, fontWeight: "700" }}>
                    {isShop ? "Explore the edit" : "Meet the studio"} →
                  </Text>
                </SatinControl>
              </View>
            </View>
          </View>
        ) : (
          <View style={{ padding: 20, gap: 18, minHeight: 330 }}>
            <View style={[s.row, { gap: 12 }]}>
              <ResponsiveArt
                name="premium/story-founder"
                alt="Fictional sample business founder"
                fit="cover"
                sizes="100px"
                style={{ width: 65, height: 65, borderRadius: 15 }}
              />
              <View>
                <Text style={s.h3}>
                  {isList ? "NOVA / STUDIO" : "Customer context"}
                </Text>
                <Text style={s.note}>Illustrative workspace</Text>
              </View>
            </View>
            {(isList
              ? [
                  "Business details · Ready to review",
                  "Website · Source recorded",
                  "Local listing · Visibility preview",
                ]
              : [
                  "New enquiry · Spring collection",
                  "Customer notes · In one place",
                  "Next action · Follow-up draft",
                ]
            ).map((line, i) => (
              <View
                key={line}
                style={{
                  flexDirection: "row",
                  gap: 10,
                  padding: 12,
                  borderRadius: 12,
                  backgroundColor: p.soft,
                }}
              >
                <Icon
                  name={
                    i === 0 ? "building" : i === 1 ? "globe" : "circle-check"
                  }
                  size={16}
                />
                <Text style={{ ...s.caption, flex: 1 }}>{line}</Text>
              </View>
            ))}
          </View>
        )}
      </Surface>
      <View style={{ marginTop: -18, marginLeft: 18, marginRight: 8 }}>
        <Prompt
          id="story-site-prompt"
          suggestion={
            isShop
              ? "Explore a storefront for our new collection"
              : isSite
                ? "Preview a fresh look for my business website"
                : "Bring my business presence into view"
          }
          onAdvance={advancePreview}
        />
      </View>
      <View
        style={{
          marginTop: 16,
          flexDirection: "row",
          gap: 8,
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        <Chip tone="lavender">
          {isShop
            ? "Collection preview"
            : isSite
              ? "Website preview"
              : isList
                ? "Recorded sources"
                : "Customer context"}
        </Chip>
        <Chip>Illustrative outputs</Chip>
      </View>
      <Text style={[s.note, { marginTop: 12, textAlign: "center" }]}>
        Sample presentation · No site is created or published.
      </Text>
    </Stage>
  );
}

export function CreativeProductPreview({
  kind,
  art,
  paused,
}: {
  kind: string;
  art: string;
  paused: boolean;
}) {
  const { s, l, p } = usePremiumDesign();
  const [output, setOutput] = useState(0);
  const voice = kind === "voice";
  return (
    <Stage
      id={`story-studio-${kind}`}
      paused={paused}
      style={{
        height: l.isPhone ? 350 : 400,
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 10,
      }}
    >
      <Surface
        style={{ padding: 0, overflow: "hidden", borderRadius: 16, flex: 1 }}
      >
        <View
          style={{
            padding: 12,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text style={{ ...s.note, fontWeight: "700" }}>
            CREATIVE WORKSPACE
          </Text>
          <Chip tone="lavender">
            {voice
              ? "Narration"
              : kind === "film"
                ? "Storyboard"
                : kind === "video"
                  ? "Sequence"
                  : "Image edit"}
          </Chip>
        </View>
        {voice ? (
          <View style={{ flex: 1, position: "relative", overflow: "hidden" }}>
            <IllustrativeFilm
              name="premium/motion-voice"
              posterName="premium/voice-studio-sculpture"
              alt="Original Voice Studio microphone with vibrating diaphragm and flowing sonic ribbons"
              paused={paused}
              style={{ position: "absolute", inset: 0 }}
            />
            <View
              style={{
                position: "absolute",
                bottom: 8,
                left: 8,
                right: 8,
                padding: 8,
                borderRadius: 10,
                backgroundColor: hexToRgba(p.navy, 0.78),
                gap: 3,
              }}
            >
              <Text style={{ ...s.note, color: p.buttonInk }}>
                {output
                  ? "“Your next possibility is already in motion.”"
                  : "“A new chapter starts with one idea.”"}
              </Text>
              <View
                style={{
                  height: 40,
                  overflow: "hidden",
                  justifyContent: "center",
                }}
              >
                <Wave light />
              </View>
            </View>
          </View>
        ) : (
          <View style={{ flex: 1, position: "relative" }}>
            <IllustrativeFilm
              name={`premium/motion-${output ? "campaign" : kind === "image" ? "bloom" : kind === "film" ? "gateway" : "velocity"}`}
              posterName={`premium/${output ? "story-product" : art}`}
              loop={Boolean(output || kind === "image")}
              paused={paused}
              fit="cover"
              alt={
                output
                  ? "Original animated product campaign with a turning blue bottle and moving leaves"
                  : kind === "film"
                    ? "Original cinematic explorer turning toward a moving luminous portal"
                    : kind === "video"
                      ? "Original cinematic blue car scene with changing reflections and environmental motion"
                      : "Original dimensional glass flower with moving petals, droplets and illumination"
              }
              style={{ width: "100%", height: "100%" }}
            />
            <View
              testID="story-studio-scan"
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                bottom: 0,
                width: 2,
                backgroundColor: hexToRgba("#FFFFFF", 0.6),
              }}
            />
            <View style={{ position: "absolute", bottom: 10, left: 10 }}>
              <Chip tone="champagne">
                {kind === "film"
                  ? "Scene 01 / Storyboard preview"
                  : kind === "video"
                    ? "00:04 / Cinematic study"
                    : "Output 01 / Ready to review"}
              </Chip>
            </View>
          </View>
        )}
        <View
          style={{
            padding: 10,
            flexDirection: "row",
            gap: 8,
            alignItems: "center",
          }}
        >
          {[0, 1, 2].map((n) => (
            <View
              key={n}
              style={{
                flex: 1,
                height: voice ? 28 : 40,
                borderRadius: 6,
                overflow: "hidden",
                borderWidth: 1,
                borderColor: p.line,
              }}
            >
              {voice ? (
                <View
                  style={{
                    height: "100%",
                    backgroundColor: hexToRgba(
                      p.signals.turquoise,
                      0.2 + n * 0.13,
                    ),
                  }}
                />
              ) : (
                <ResponsiveArt
                  name={`premium/${n === 1 ? "story-product" : n === 2 ? "story-founder" : art}`}
                  sizes="100px"
                  alt=""
                  fit="cover"
                  style={{ width: "100%", height: "100%" }}
                />
              )}
            </View>
          ))}
          <SatinControl
            accessibilityRole="button"
            accessibilityLabel={`Switch sample ${kind} output`}
            onPress={() => setOutput((v) => 1 - v)}
            variant="icon"
            style={{
              width: 44,
              height: 44,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Icon name="sliders" size={16} />
          </SatinControl>
        </View>
      </Surface>
      <View
        testID="story-studio-review"
        style={{
          alignSelf: "flex-end",
          marginTop: -4,
          marginRight: 8,
          padding: 9,
          borderRadius: 10,
          backgroundColor: p.navy,
          flexDirection: "row",
          gap: 8,
          alignItems: "center",
        }}
      >
        <Icon name="circle-check" color={p.signals.turquoise} size={13} />
        <Text style={{ ...s.note, color: p.buttonInk }}>
          Sample output · Review first
        </Text>
      </View>
    </Stage>
  );
}
