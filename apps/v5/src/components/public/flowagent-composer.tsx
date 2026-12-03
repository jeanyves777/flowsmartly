import {
  createElement,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  Modal,
  Platform,
  Pressable as NativePressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { Link } from "expo-router";
import { useReducedMotion } from "./motion";
import {
  GradientFrame,
  AgentOrb,
  PremiumIcon,
  usePremiumDesign,
} from "./premium-primitives";
import { PrimaryButton, SatinControl as Pressable } from "./ui";
import { FLOWAGENT_APP, goToFlowAgent } from "@/lib/destinations";
import { getConsentPreferences, onConsentChange } from "@/lib/analytics";
import { hexToRgba } from "@/theme/tokens";
import { ROUTES } from "./nav";
import facts from "@/content/product-facts.json";
const subscribeConsent = (listener: () => void) =>
  onConsentChange(() => listener());
const SUGGESTIONS = [
  "How can I grow my business?",
  "Can FlowSmartly manage my social media?",
  "How can I automate my marketing?",
  "Help me create a professional video.",
  "Which plan is right for my business?",
];

/** Public introduction only. The bounded viewport modal never stacks on the launcher.
 * No inference, credits, conversation or execution API: work continues at the existing auth destination. */
export function FlowAgentComposer({
  open,
  onOpenChange,
  motionPaused,
  onToggleMotion,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  motionPaused: boolean;
  onToggleMotion: () => void;
}) {
  const { t, l, p, s } = usePremiumDesign();
  const reduced = useReducedMotion();
  const animate = !reduced && !motionPaused;
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [index, setIndex] = useState(0);
  const [focused, setFocused] = useState(false);
  const [closing, setClosing] = useState(false);
  const [viewport, setViewport] = useState<{
    height: number;
    top: number;
  } | null>(null);
  const consent = useSyncExternalStore(
    subscribeConsent,
    () => getConsentPreferences() !== null,
    () => false,
  );
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const floatingInput = useRef<TextInput>(null);
  const dialogInput = useRef<TextInput>(null);
  const scroll = useRef<ScrollView>(null);
  const visible = open || closing;
  const showing = useRef(visible);
  showing.current = visible;
  const lastOutside = useRef<HTMLElement | null>(null);
  const returnTarget = useRef<HTMLElement | null>(null);
  const wasVisible = useRef(false);
  const restoringFloatingFocus = useRef(false);
  const close = useCallback(() => {
    if (!open) return;
    dialogInput.current?.blur();
    setFocused(false);
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setClosing(animate);
    onOpenChange(false);
    if (animate) closeTimer.current = setTimeout(() => setClosing(false), 180);
  }, [animate, onOpenChange, open]);
  useEffect(
    () => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    },
    [],
  );
  // Modal owns focus containment and Escape/native back. Remember the launcher
  // separately because the floating input is hidden while the portal is open.
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const remember = (event: FocusEvent) => {
      if (!showing.current && event.target instanceof HTMLElement)
        lastOutside.current = event.target;
    };
    const rememberPointer = (event: PointerEvent) => {
      if (!showing.current && event.target instanceof Element) {
        const target = event.target.closest<HTMLElement>(
          'button,a,input,[role="button"],[role="link"]',
        );
        if (target) lastOutside.current = target;
      }
    };
    document.addEventListener("focusin", remember);
    document.addEventListener("pointerdown", rememberPointer, true);
    return () => {
      document.removeEventListener("focusin", remember);
      document.removeEventListener("pointerdown", rememberPointer, true);
    };
  }, []);
  useEffect(() => {
    if (visible && !wasVisible.current)
      returnTarget.current = lastOutside.current;
    if (!visible && wasVisible.current && Platform.OS === "web" && !l.isPhone) {
      requestAnimationFrame(() => {
        const target = returnTarget.current;
        if (target?.isConnected) {
          restoringFloatingFocus.current =
            target.getAttribute("data-testid") === "flowagent-floating-input";
          target.focus({ preventScroll: true });
        }
      });
    }
    wasVisible.current = visible;
  }, [visible, l.isPhone]);
  useEffect(() => {
    if (!visible || Platform.OS !== "web") return;
    const visual = window.visualViewport;
    const synchronize = () =>
      setViewport({
        height: visual?.height ?? window.innerHeight,
        top: visual?.offsetTop ?? 0,
      });
    synchronize();
    visual?.addEventListener("resize", synchronize);
    visual?.addEventListener("scroll", synchronize);
    window.addEventListener("resize", synchronize);
    const scrollers = Array.from(
      document.querySelectorAll<HTMLElement>(
        '[data-testid="public-page-scroll"]',
      ),
    );
    const previous = scrollers.map((element) => element.style.overflowY);
    scrollers.forEach((element) => {
      element.style.overflowY = "hidden";
    });
    return () => {
      visual?.removeEventListener("resize", synchronize);
      visual?.removeEventListener("scroll", synchronize);
      window.removeEventListener("resize", synchronize);
      scrollers.forEach((element, i) => {
        element.style.overflowY = previous[i];
      });
    };
  }, [visible]);
  useEffect(() => {
    if (reduced || motionPaused || focused || text || visible) return;
    const id = setInterval(() => {
      if (typeof document === "undefined" || !document.hidden)
        setIndex((i) => (i + 1) % SUGGESTIONS.length);
    }, 5000);
    return () => clearInterval(id);
  }, [reduced, motionPaused, focused, text, visible]);
  const submit = () => {
    setSubmitted(text.trim() || SUGGESTIONS[index]);
    scroll.current?.scrollTo({ y: 0, animated: false });
    onOpenChange(true);
  };
  const inputStyle = {
    fontFamily: s.body.fontFamily,
    fontSize: 16,
    lineHeight: 24,
    color: t.text,
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    height: 48,
    paddingHorizontal: 2,
    outlineStyle: "none",
  } as never;
  return (
    <>
      <View
        testID="flowagent-composer"
        aria-hidden={visible}
        style={{
          display: visible ? "none" : "flex",
          position: "absolute",
          bottom: consent ? (l.isPhone ? 14 : 24) : l.isPhone ? 158 : 138,
          left: l.isPhone ? 12 : undefined,
          right: l.isPhone ? 12 : 28,
          width: l.isPhone ? undefined : 540,
          maxWidth: 620,
          zIndex: 80,
        }}
      >
        <GradientFrame
          testID="flowagent-composer-frame"
          style={{ borderRadius: 50, boxShadow: `0 12px 55px ${p.shadow}` }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              padding: 8,
              paddingLeft: 14,
              borderRadius: 48,
              backgroundColor: t.surfaceRaised,
            }}
          >
            <AgentOrb />
            <TextInput
              ref={floatingInput}
              testID="flowagent-floating-input"
              accessibilityLabel="Ask about FlowSmartly"
              value={text}
              onChangeText={(value) => {
                setText(value);
                onOpenChange(true);
              }}
              onFocus={() => {
                setFocused(true);
                if (restoringFloatingFocus.current) {
                  restoringFloatingFocus.current = false;
                  return;
                }
                onOpenChange(true);
              }}
              onBlur={() => setFocused(false)}
              onSubmitEditing={submit}
              returnKeyType="send"
              placeholder={SUGGESTIONS[index]}
              placeholderTextColor={t.textMuted}
              style={inputStyle}
            />
            <Pressable
              accessibilityRole="button"
              variant="agent"
              shape="circle"
              accessibilityLabel="Open your FlowAgent question"
              onPress={submit}
              style={{
                width: 48,
                height: 48,
                borderRadius: 24,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <PremiumIcon name="arrow-up" color={p.buttonInk} size={21} />
            </Pressable>
          </View>
        </GradientFrame>
      </View>
      {visible && (
        <Modal
          visible
          transparent
          animationType="none"
          aria-label="FlowAgent public preview"
          onRequestClose={close}
          onShow={() => {
            if (!l.isPhone)
              requestAnimationFrame(() => dialogInput.current?.focus());
          }}
        >
          <View
            testID="flowagent-preview-overlay"
            {...(Platform.OS === "web"
              ? { dataSet: { closing: String(closing) } }
              : {})}
            style={{
              flexGrow: Platform.OS === "web" ? 0 : 1,
              flexShrink: 0,
              flexBasis: "auto",
              minHeight: 0,
              width: "100%",
              height:
                Platform.OS === "web"
                  ? ((viewport?.height ?? "100dvh") as never)
                  : "100%",
              top: Platform.OS === "web" ? (viewport?.top ?? 0) : 0,
              alignItems: "center",
              justifyContent: l.isPhone ? "flex-end" : "center",
              padding: l.isPhone ? 12 : 24,
              backgroundColor: hexToRgba(p.navy, 0.48),
            }}
          >
            {Platform.OS === "web"
              ? createElement(
                  "style",
                  {},
                  `
          [data-testid="flowagent-preview-overlay"]{box-sizing:border-box;padding-top:max(12px,env(safe-area-inset-top));padding-bottom:max(12px,env(safe-area-inset-bottom));overscroll-behavior:none;}
          [data-testid="flowagent-preview-scroll"]{overscroll-behavior:contain;touch-action:pan-y pinch-zoom;}
          [data-testid="flowagent-preview-input-row"]:focus-within{border-color:${p.blue};box-shadow:0 0 0 3px ${hexToRgba(p.blue, 0.13)};}
          [data-testid="flowagent-composer-panel"]{backdrop-filter:blur(16px);transition:${animate ? "opacity .18s ease,transform .18s ease" : "none"};}
          [data-testid="flowagent-composer-panel"] [dir="auto"]{overflow-wrap:anywhere;}
          @starting-style{[data-testid="flowagent-composer-panel"]{opacity:0;transform:translateY(${animate ? "10px" : "0"});}}
          @media(prefers-reduced-motion:reduce){[data-testid="flowagent-composer-panel"]{backdrop-filter:blur(16px);transition:none!important;}}
        `,
                )
              : null}
            {Platform.OS === "web" ? (
              createElement("div", {
                "aria-hidden": true,
                onClick: close,
                style: { position: "absolute", inset: 0 },
              })
            ) : (
              <NativePressable
                accessible={false}
                focusable={false}
                onPress={close}
                style={{ position: "absolute", inset: 0 }}
              />
            )}
            <View
              testID="flowagent-composer-panel"
              style={[
                s.glass,
                {
                  width: "100%",
                  maxWidth: 560,
                  height: l.isPhone ? "100%" : 680,
                  maxHeight: "100%",
                  minHeight: 0,
                  flexShrink: 1,
                  overflow: "hidden",
                  backgroundColor: p.glass,
                  borderRadius: l.isPhone ? 24 : 28,
                  opacity: open ? 1 : 0,
                  transform: [{ translateY: open || !animate ? 0 : 10 }],
                },
              ]}
            >
              <View
                testID="flowagent-preview-header"
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexShrink: 0,
                  gap: 12,
                  padding: l.isPhone ? 16 : 20,
                  borderBottomWidth: 1,
                  borderColor: p.line,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                    flexGrow: 1,
                    flexShrink: 1,
                    minWidth: 0,
                  }}
                >
                  <AgentOrb />
                  <View style={{ gap: 2, flexShrink: 1, minWidth: 0 }}>
                    <Text style={[s.text, { fontSize: 17, lineHeight: 23 }]}>
                      Meet FlowAgent
                    </Text>
                    <Text style={[s.small, { fontSize: 13, lineHeight: 19 }]}>
                      Public preview · Sign in to work
                    </Text>
                  </View>
                </View>
                <Pressable
                  testID="flowagent-preview-close"
                  accessibilityRole="button"
                  variant="icon"
                  tone="silver"
                  shape="circle"
                  accessibilityLabel="Close FlowAgent preview"
                  onPress={close}
                  style={{
                    width: 44,
                    height: 44,
                    flexShrink: 0,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <PremiumIcon name="xmark" size={18} />
                </Pressable>
              </View>
              <ScrollView
                ref={scroll}
                testID="flowagent-preview-scroll"
                style={{
                  flexGrow: 1,
                  flexShrink: 1,
                  flexBasis: 0,
                  minHeight: 0,
                }}
                contentContainerStyle={{
                  padding: l.isPhone ? 18 : 24,
                  gap: 20,
                }}
                showsVerticalScrollIndicator
                keyboardShouldPersistTaps="handled"
              >
                {submitted ? (
                  <View testID="flowagent-preview-result" style={{ gap: 18 }}>
                    <View
                      style={{
                        gap: 8,
                        padding: 16,
                        borderRadius: 16,
                        backgroundColor: p.soft,
                        borderWidth: 1,
                        borderColor: p.line,
                      }}
                    >
                      <Text
                        style={[
                          s.small,
                          {
                            fontSize: 12,
                            lineHeight: 18,
                            fontWeight: "700",
                            color: p.accent,
                          },
                        ]}
                      >
                        YOUR GOAL
                      </Text>
                      <Text style={[s.text, { fontSize: 20, lineHeight: 29 }]}>
                        {submitted}
                      </Text>
                    </View>
                    <Text style={[s.text, { fontSize: 23, lineHeight: 30 }]}>
                      Your workspace is the next step.
                    </Text>
                    <Text style={s.small}>
                      Bring your goal into your FlowAgent workspace. Sign in to
                      use your business context, enabled capabilities and
                      connected accounts.
                    </Text>
                    <Text style={[s.small, { fontSize: 14, lineHeight: 22 }]}>
                      This public preview does not answer with live AI, run
                      tasks or use credits. Your text stays in this page and is
                      not sent.
                    </Text>
                    <PrimaryButton
                      label="Continue in FlowAgent"
                      webHref={FLOWAGENT_APP}
                      onPress={goToFlowAgent}
                      full
                    />
                    <Pressable
                      accessibilityRole="button"
                      variant="secondary"
                      tone="silver"
                      onPress={() => {
                        setSubmitted("");
                        scroll.current?.scrollTo({ y: 0, animated: false });
                      }}
                      style={{
                        minHeight: 44,
                        padding: 12,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Text
                        style={[s.small, { color: t.text, fontWeight: "600" }]}
                      >
                        Ask another question
                      </Text>
                    </Pressable>
                  </View>
                ) : (
                  <View style={{ gap: 18 }}>
                    <Text
                      style={[
                        s.text,
                        {
                          fontSize: l.isPhone ? 25 : 28,
                          lineHeight: l.isPhone ? 33 : 36,
                          letterSpacing: -0.6,
                        },
                      ]}
                    >
                      What’s your next big move?
                    </Text>
                    <Text style={s.small}>{facts.overview.answer}</Text>
                    <View style={{ gap: 9 }}>
                      {SUGGESTIONS.filter(
                        (_, i) => i === 0 || i === 3 || i === 4,
                      ).map((question) => (
                        <Pressable
                          key={question}
                          testID="flowagent-preview-suggestion"
                          accessibilityRole="button"
                          variant="secondary"
                          tone="silver"
                          onPress={() => {
                            setText(question);
                            setSubmitted(question);
                            scroll.current?.scrollTo({ y: 0, animated: false });
                          }}
                          style={{
                            paddingVertical: 12,
                            paddingHorizontal: 13,
                            minHeight: 48,
                            flexDirection: "row",
                            gap: 10,
                            alignItems: "center",
                          }}
                        >
                          <Text
                            style={[
                              s.small,
                              {
                                fontSize: 15,
                                lineHeight: 22,
                                color: t.text,
                                flexShrink: 1,
                                flexGrow: 1,
                                flexBasis: 0,
                                minWidth: 0,
                              },
                            ]}
                          >
                            {question}
                          </Text>
                          <PremiumIcon
                            name="arrow-up-right-from-square"
                            size={13}
                          />
                        </Pressable>
                      ))}
                    </View>
                    <Link
                      href={ROUTES.flowAgent as never}
                      onPress={close}
                      style={[
                        s.link,
                        { fontSize: 15, lineHeight: 23, paddingVertical: 11 },
                      ]}
                    >
                      Explore what FlowAgent can do
                    </Link>
                  </View>
                )}
              </ScrollView>
              <View
                testID="flowagent-preview-footer"
                style={{
                  flexShrink: 0,
                  paddingHorizontal: l.isPhone ? 16 : 20,
                  paddingTop: 14,
                  paddingBottom: 10,
                  borderTopWidth: 1,
                  borderColor: p.line,
                  gap: 8,
                }}
              >
                <View
                  testID="flowagent-preview-input-row"
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                    padding: 5,
                    paddingLeft: 12,
                    borderRadius: 17,
                    borderWidth: 1,
                    borderColor: p.line,
                    backgroundColor: p.soft,
                  }}
                >
                  <TextInput
                    ref={dialogInput}
                    testID="flowagent-dialog-input"
                    accessibilityLabel="Your question for FlowAgent"
                    value={text}
                    onChangeText={setText}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    onSubmitEditing={submit}
                    returnKeyType="send"
                    placeholder="What would you like to do?"
                    placeholderTextColor={t.textMuted}
                    style={inputStyle}
                  />
                  <Pressable
                    accessibilityRole="button"
                    variant="agent"
                    shape="circle"
                    accessibilityLabel="Preview this question"
                    onPress={submit}
                    style={{
                      width: 44,
                      height: 44,
                      flexShrink: 0,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <PremiumIcon
                      name="arrow-up"
                      color={p.buttonInk}
                      size={18}
                    />
                  </Pressable>
                </View>
                <View
                  style={{
                    flexDirection: "row",
                    gap: 12,
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Text
                    style={[
                      s.small,
                      {
                        fontSize: 12,
                        lineHeight: 18,
                        flexGrow: 1,
                        flexShrink: 1,
                        flexBasis: 0,
                        minWidth: 0,
                      },
                    ]}
                  >
                    Preview only. No work runs or credits are used.
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    variant="icon"
                    tone="silver"
                    shape="circle"
                    accessibilityLabel={
                      motionPaused
                        ? "Resume visual motion"
                        : "Pause visual motion"
                    }
                    onPress={onToggleMotion}
                    style={{
                      width: 44,
                      height: 44,
                      flexShrink: 0,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <PremiumIcon
                      name={motionPaused ? "play" : "pause"}
                      size={15}
                    />
                  </Pressable>
                </View>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </>
  );
}
