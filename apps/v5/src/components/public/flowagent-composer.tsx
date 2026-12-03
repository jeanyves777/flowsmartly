import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { Platform, Text, TextInput, View } from 'react-native';
import { Link } from 'expo-router';
import { useReducedMotion } from './motion';
import {
  GradientFrame,
  AgentOrb,
  PremiumIcon,
  usePremiumDesign,
} from './premium-primitives';
import { PrimaryButton, SatinControl as Pressable } from './ui';
import { FLOWAGENT_APP, goToFlowAgent } from '@/lib/destinations';
import { getConsentPreferences, onConsentChange } from '@/lib/analytics';
import { ROUTES } from './nav';
import facts from '@/content/product-facts.json';
const subscribeConsent = (listener: () => void) =>
  onConsentChange(() => listener());
const SUGGESTIONS = [
  'How can I grow my business?',
  'Can FlowSmartly manage my social media?',
  'How can I automate my marketing?',
  'Help me create a professional video.',
  'Which plan is right for my business?',
];
/** Public introduction only. No inference, credit, conversation or execution API.
 * Work continues through the existing authenticated /flowagent destination. */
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
  const [text, setText] = useState('');
  const [submitted, setSubmitted] = useState('');
  const [index, setIndex] = useState(0);
  const [focused, setFocused] = useState(false);
  const consent = useSyncExternalStore(
    subscribeConsent,
    () => getConsentPreferences() !== null,
    () => false,
  );
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const visible = open || closing;
  const input = useRef<TextInput>(null);
  const close = useCallback(() => {
    input.current?.blur();
    setClosing(true);
    onOpenChange(false);
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setClosing(false), 220);
  }, [onOpenChange]);
  useEffect(
    () => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    },
    [],
  );

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);
  useEffect(() => {
    if (reduced || motionPaused || focused || text || open) return;
    const id = setInterval(() => {
      if (typeof document === 'undefined' || !document.hidden)
        setIndex((i) => (i + 1) % SUGGESTIONS.length);
    }, 5000);
    return () => clearInterval(id);
  }, [reduced, motionPaused, focused, text, open]);
  useEffect(() => {
    if (!open || Platform.OS !== 'web') return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, close]);
  const submit = () => {
    setSubmitted(text.trim() || SUGGESTIONS[index]);
    onOpenChange(true);
  };
  return (
    <View
      testID="flowagent-composer"
      style={{
        position: 'absolute',
        bottom: consent ? (l.isPhone ? 14 : 24) : l.isPhone ? 158 : 138,
        left: l.isPhone ? 12 : undefined,
        right: l.isPhone ? 12 : 28,
        width: l.isPhone ? undefined : 540,
        maxWidth: 620,
        zIndex: 80,
        gap: 12,
      }}
    >
      {visible && (
        <View
          role="dialog"
          aria-label="FlowAgent public preview"
          aria-hidden={!open}
          testID="flowagent-composer-panel"
          style={[
            s.glass,
            {
              backgroundColor: t.surfaceRaised,
              opacity: open ? 1 : 0,
              transform: [{ translateY: open ? 0 : 12 }],
              borderRadius: 30,
              padding: l.isPhone ? 22 : 28,
              gap: 20,
              maxHeight: l.isPhone ? 430 : 520,
            },
          ]}
        >
          <View style={s.between}>
            <View style={s.row}>
              <AgentOrb />
              <View>
                <Text style={s.text}>Meet FlowAgent</Text>
                <Text style={s.note}>Public preview · Sign in to work</Text>
              </View>
            </View>
            <Pressable
              accessibilityRole="button"
              variant="icon" shape="circle"
              accessibilityLabel="Close FlowAgent preview"
              style={s.roundButton}
              onPress={close}
            >
              <PremiumIcon name="xmark" />
            </Pressable>
          </View>
          {submitted ? (
            <View style={{ gap: 16 }}>
              <Text style={[s.text, { fontSize: 20, lineHeight: 29 }]}>
                {submitted}
              </Text>
              <Text style={s.small}>
                Bring your goal into your FlowAgent workspace. Sign in to use
                your business context, enabled capabilities and connected
                accounts.
              </Text>
              <Text style={s.note}>
                This public preview does not answer with live AI, run tasks or
                use credits. Your text stays in this page and is not sent.
              </Text>
              <PrimaryButton
                label="Continue in FlowAgent"
                icon="arrow-right"
                iconRight
                webHref={FLOWAGENT_APP}
                onPress={goToFlowAgent}
              />
            </View>
          ) : (
            <View style={{ gap: 16 }}>
              <Text style={[s.text, { fontSize: 24, lineHeight: 31 }]}>
                What’s your next big move?
              </Text>
              <Text style={s.small}>{facts.overview.answer}</Text>
              <View style={{ gap: 8 }}>
                {SUGGESTIONS.filter(
                  (_, i) => i === 0 || i === 3 || i === 4,
                ).map((question) => (
                  <Pressable
                    key={question}
                    accessibilityRole="button"
                    onPress={() => {
                      setText(question);
                      setSubmitted(question);
                    }}
                    style={{
                      paddingVertical: 10,
                      minHeight: 44,
                      borderBottomWidth: 1,
                      borderColor: p.line,
                      flexDirection: 'row',
                      gap: 10,
                      alignItems: 'center',
                    }}
                  >
                    <Text
                      style={[
                        s.small,
                        { color: t.text, flexShrink: 1, flexGrow: 1 },
                      ]}
                    >
                      {question}
                    </Text>
                    <PremiumIcon name="arrow-up-right-from-square" size={13} />
                  </Pressable>
                ))}
              </View>
              <Link href={ROUTES.flowAgent as never} style={s.link}>
                Explore what FlowAgent can do{' '}
                <PremiumIcon name="arrow-right" size={14} />
              </Link>
            </View>
          )}
          <Pressable
            accessibilityRole="button"
            onPress={onToggleMotion}
            style={{ minHeight: 44, justifyContent: 'center' }}
          >
            <Text style={s.note}>
              {motionPaused ? 'Resume visual motion' : 'Pause visual motion'}
            </Text>
          </Pressable>
        </View>
      )}
      <GradientFrame
        testID="flowagent-composer-frame"
        style={{ borderRadius: 50, boxShadow: `0 12px 55px ${p.shadow}` }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            padding: 8,
            paddingLeft: 14,
            borderRadius: 48,
            backgroundColor: t.surfaceRaised,
          }}
        >
          <AgentOrb />
          <TextInput
            ref={input}
            accessibilityLabel="Ask about FlowSmartly"
            value={text}
            onChangeText={setText}
            onFocus={() => {
              setFocused(true);
              onOpenChange(true);
            }}
            onBlur={() => setFocused(false)}
            onSubmitEditing={submit}
            returnKeyType="send"
            placeholder={SUGGESTIONS[index]}
            placeholderTextColor={t.textMuted}
            style={
              {
                fontFamily: s.body.fontFamily,
                fontSize: l.isPhone ? 14 : 16,
                color: t.text,
                flexGrow: 1,
                flexShrink: 1,
                flexBasis: 0,
                minWidth: 0,
                height: 48,
                outlineStyle: 'none',
              } as never
            }
          />
          <Pressable
            accessibilityRole="button"
            variant="agent" shape="circle"
            accessibilityLabel="Open your FlowAgent question"
            onPress={submit}
            style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              backgroundColor: p.blue,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <PremiumIcon name="arrow-up" color={p.buttonInk} size={21} />
          </Pressable>
        </View>
      </GradientFrame>
    </View>
  );
}
