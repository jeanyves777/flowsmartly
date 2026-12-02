import { useEffect, useRef, useState } from 'react';
import {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import {
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import { Link } from 'expo-router';
import { PageShell } from './page-shell';
import { Heading, PrimaryButton, SecondaryButton, ButtonRow, Band } from './ui';
import {
  Animated,
  Reveal,
  PremiumMotionStyles,
  useReducedMotion,
} from './motion';
import { ResponsiveArt } from './media';
import { BrandLogo } from './brand-logo';
import {
  PremiumIcon as Icon,
  AgentOrb,
  GradientFrame,
  usePremiumDesign,
} from './premium-primitives';
import { FlowAgentComposer } from './flowagent-composer';
import { Dashboard, WorkflowDemo } from './premium-demos';
import { ROUTES } from './nav';
import { organizationJsonLd, webSiteJsonLd } from './seo';
import { PUBLIC_BILLING_PLANS } from '@/content/public-billing-plans';
import { AUTH, goToRegister } from '@/lib/destinations';
import { hexToRgba } from '@/theme/tokens';

function goToScene(id: string, reduced: boolean) {
  if (Platform.OS === 'web')
    document.getElementById(id)?.scrollIntoView({
      behavior: reduced ? 'instant' : 'smooth',
      block: 'start',
    });
}
function SceneLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const { s } = usePremiumDesign();
  return (
    <Link href={href as never} style={s.link}>
      {children}
      <Icon name="arrow-right" size={15} />
    </Link>
  );
}
function HeroArtwork() {
  const { s, l, p } = usePremiumDesign();
  const reduced = useReducedMotion();
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const tilt = useAnimatedStyle(() => ({
    transform: [
      { perspective: 1100 },
      { rotateY: `${x.value}deg` },
      { rotateX: `${y.value}deg` },
    ],
  }));

  return (
    <View
      testID="premium-hero-stage"
      onPointerMove={(event) => {
        if (reduced || l.isCompact) return;
        x.value = withTiming((event.nativeEvent.offsetX / 650 - 0.5) * 9, {
          duration: 180,
        });
        y.value = withTiming((0.5 - event.nativeEvent.offsetY / 650) * 7, {
          duration: 180,
        });
      }}
      onPointerLeave={() => {
        x.value = withTiming(0);
        y.value = withTiming(0);
      }}
      style={{
        width: l.isStacked ? '100%' : undefined,
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: l.isStacked ? 'auto' : 0,
        height: l.isPhone ? 410 : l.isTablet ? 560 : 650,
        position: 'relative',
        minWidth: 0,
      }}
    >
      <View
        testID="premium-aurora"
        pointerEvents="none"
        style={{ position: 'absolute', inset: 0 } as ViewStyle}
      />
      <View
        testID="premium-floating-art"
        style={{ position: 'absolute', inset: 0 } as ViewStyle}
      >
        <Animated.View style={[{ width: '100%', height: '100%' }, tilt]}>
          <ResponsiveArt
            name="premium/flowagent-orbit"
            priority
            alt="Original FlowAgent intelligence sculpture: a luminous blue glass sphere, polished chrome orbit and amber core"
            style={{ width: '100%', height: '100%' }}
          />
        </Animated.View>
      </View>
      <View
        testID="premium-hero-mobile-tag-a"
        style={[
          s.glass,
          {
            display: l.isPhone ? 'flex' : 'none',
            position: 'absolute',
            top: 8,
            left: 0,
            width: 240,
            padding: 12,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            borderRadius: 22,
          },
        ]}
      >
        <AgentOrb />
        <View style={{ flexShrink: 1, gap: 3 }}>
          <Text style={[s.text, { fontSize: 15 }]}>FlowAgent</Text>
          <Text style={s.note}>Your next move, prepared.</Text>
        </View>
      </View>
      <View
        testID="premium-hero-mobile-tag-b"
        style={[
          s.glass,
          {
            display: l.isPhone ? 'flex' : 'none',
            position: 'absolute',
            bottom: 6,
            right: 0,
            width: 210,
            padding: 14,
            gap: 10,
            borderRadius: 22,
          },
        ]}
      >
        <Text style={[s.text, { fontSize: 15 }]}>Campaign prepared</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          {['instagram', 'google', 'shopify'].map((name) => (
            <BrandLogo key={name} name={name} size={20} />
          ))}
        </View>
        <Text style={s.note}>Demonstration preview</Text>
      </View>
      <View
        testID="premium-hero-float-a"
        style={[
          s.glass,
          {
            position: 'absolute',
            top: l.isPhone ? 32 : 90,
            left: l.isPhone ? 0 : -12,
            padding: 16,
            borderRadius: 20,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            maxWidth: l.isPhone ? 250 : 300,
          },
        ]}
      >
        <AgentOrb />
        <View style={{ gap: 4, flexShrink: 1 }}>
          <Text style={s.text}>Your next move, prepared.</Text>
          <Text style={s.note}>FlowAgent · Illustrative preview</Text>
        </View>
      </View>
      <View
        testID="premium-hero-float-b"
        style={[
          s.glass,
          {
            position: 'absolute',
            bottom: l.isPhone ? 38 : 80,
            right: 0,
            padding: 20,
            borderRadius: 23,
            gap: 12,
            width: l.isPhone ? 230 : 300,
          },
        ]}
      >
        <View style={s.between}>
          <Text style={s.text}>A launch, in harmony.</Text>
          <Icon name="circle-check" />
        </View>
        <View style={s.row}>
          {['instagram', 'google', 'shopify'].map((name) => (
            <View
              key={name}
              style={{
                padding: 10,
                borderRadius: 12,
                backgroundColor: p.soft,
              }}
            >
              <BrandLogo name={name} size={23} />
            </View>
          ))}
          <Text style={s.note}>+ your tools</Text>
        </View>
        <Text style={s.note}>
          Social · Email · Commerce{`\n`}Demonstration only
        </Text>
      </View>
    </View>
  );
}
function Hero() {
  const { s, l, p } = usePremiumDesign();
  const reduced = useReducedMotion();
  return (
    <Band
      art="none"
      style={{
        paddingVertical: l.isPhone ? 42 : 70,
        backgroundColor: p.canvas,
      }}
    >
      <View testID="premium-hero-rebuilt" style={{ gap: 30 }}>
        <View
          testID="premium-hero-composition"
          style={[s.split, { gap: l.isPhone ? 0 : 22, alignItems: 'center' }]}
        >
          <View
            testID="premium-hero-copy"
            style={[s.copy, { zIndex: 2, gap: 24 }]}
          >
            <View testID="premium-hero-eyebrow" style={s.pill}>
              <Icon name="wand-magic-sparkles" size={14} />
              <Text style={s.label}>BUSINESS, REIMAGINED.</Text>
            </View>
            <Reveal testID="premium-hero-title" mode="enter" distance={18}>
              <Heading level={1} style={s.display}>
                Your next{'\n'}big thing.{'\n'}
                <Text style={{ color: p.accent }}>Already in motion.</Text>
              </Heading>
            </Reveal>
            <Text
              testID="premium-hero-body"
              style={[s.body, { maxWidth: 590 }]}
            >
              The AI-powered business operating system for your next chapter.
              Create, connect and grow — with FlowAgent bringing it all
              together.
            </Text>
            <View testID="premium-hero-actions">
              <ButtonRow>
                <PrimaryButton
                  label="Create your account"
                  icon="arrow-right"
                  iconRight
                  size="lg"
                  webHref={AUTH.register}
                  onPress={goToRegister}
                />
                <SecondaryButton
                  label="See it in motion"
                  icon="play"
                  size="lg"
                  onPress={() => goToScene('home-workflow', reduced)}
                />
              </ButtonRow>
            </View>
            <Text testID="premium-hero-note" style={s.caption}>
              One workspace. Your brand. Your control.
            </Text>
          </View>
          <HeroArtwork />
        </View>
        <View
          style={{
            borderTopWidth: 1,
            borderColor: p.line,
            paddingTop: 28,
            gap: 18,
          }}
        >
          <View
            style={[
              s.between,
              { justifyContent: 'center', gap: l.isPhone ? 22 : 45 },
            ]}
          >
            {[
              'instagram',
              'facebook',
              'google',
              'linkedin',
              'shopify',
              'stripe',
            ].map((name) => (
              <View key={name} style={s.row}>
                <BrandLogo name={name} size={24} />
                {!l.isPhone && (
                  <Text style={s.caption}>
                    {name.charAt(0).toUpperCase() + name.slice(1)}
                  </Text>
                )}
              </View>
            ))}
          </View>
          <Text style={[s.note, { textAlign: 'center' }]}>
            Work through supported connected platforms. Available actions depend
            on provider permissions.
          </Text>
        </View>
      </View>
    </Band>
  );
}
const CREATIVE = [
  {
    name: 'Image Studio',
    title: 'Make the impossible, visible.',
    body: 'From your brief to a visual world that feels unmistakably yours.',
    art: 'creative-bloom',
    href: ROUTES.aiStudio,
    tag: 'IMAGINE WITHOUT LIMITS',
    kind: 'image',
  },
  {
    name: 'Video Studio',
    title: 'Stop the scroll. Start a story.',
    body: 'Bring product stories and campaigns into a new dimension.',
    art: 'video-velocity',
    href: ROUTES.videoStudio,
    tag: 'MAKE EVERY FRAME COUNT',
    kind: 'video',
  },
  {
    name: 'Film Studio',
    title: 'Your world. Your characters. Your film.',
    body: 'Shape cinematic stories with scenes, characters and a creative brief.',
    art: 'film-gateway',
    href: ROUTES.videoStudio,
    tag: 'THINK CINEMATIC',
    kind: 'film',
  },
  {
    name: 'Voice Studio',
    title: 'Give your ideas a voice.',
    body: 'Voiceover and narration, with permission for the voices you use.',
    art: '',
    href: ROUTES.videoStudio,
    tag: 'SOUND LIKE YOURSELF',
    kind: 'voice',
  },
];
/** Editorial snap carousel adapted from Velora CardsCarousel (MIT). Native
 * ScrollView replaces DOM/motion dependencies. Attribution is retained. */
function CreativeCarousel() {
  const { s, l, p } = usePremiumDesign();
  const reduced = useReducedMotion();
  const scroll = useRef<ScrollView>(null);
  const [index, setIndex] = useState(0);
  const [motion, setMotion] = useState(false);
  const width = l.isPhone ? l.width - 48 : l.isTablet ? 450 : 500;
  const move = (direction: number) => {
    const next = Math.max(0, Math.min(CREATIVE.length - 1, index + direction));
    setIndex(next);
    scroll.current?.scrollTo({ x: next * (width + 24), animated: !reduced });
  };
  return (
    <View
      testID="creative-gallery"
      style={[s.section, { paddingHorizontal: 0 }]}
    >
      <Reveal
        style={{ paddingHorizontal: l.gutter + (l.isPhone ? 8 : 34), gap: 22 }}
      >
        <Text style={s.label}>THE CREATIVE POSSIBILITIES ARE YOURS.</Text>
        <View style={s.between}>
          <Heading level={2} style={s.h2}>
            Create like there’s{`\n`}no ceiling.
          </Heading>
          <Text style={[s.body, { maxWidth: 400 }]}>
            One idea can become an entire world. Meet your new creative
            department.
          </Text>
        </View>
      </Reveal>
      <ScrollView
        ref={scroll}
        horizontal
        testID="premium-carousel"
        role="region"
        aria-label="Creative Studio showcases"
        tabIndex={0}
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={width + 24}
        onScroll={(event) =>
          setIndex(Math.round(event.nativeEvent.contentOffset.x / (width + 24)))
        }
        scrollEventThrottle={100}
        contentContainerStyle={{
          paddingHorizontal: l.gutter + (l.isPhone ? 8 : 34),
          gap: 24,
          paddingVertical: 12,
        }}
      >
        {CREATIVE.map((item, i) => (
          <View
            key={item.name}
            testID="premium-editorial-card"
            style={[
              s.portraitCard,
              {
                width,
                backgroundColor: i === 3 ? p.violet : p.navy,
                borderColor: hexToRgba(p.buttonInk, 0.15),
              },
            ]}
          >
            <View style={{ padding: l.isPhone ? 26 : 34, gap: 14, zIndex: 2 }}>
              <Text style={[s.label, { color: p.buttonInk, opacity: 0.78 }]}>
                {item.name}
              </Text>
              <Heading
                level={3}
                style={[
                  s.h3,
                  {
                    color: p.buttonInk,
                    fontSize: l.isPhone ? 35 : 43,
                    lineHeight: l.isPhone ? 39 : 48,
                  },
                ]}
              >
                {item.title}
              </Heading>
            </View>
            <View
              testID={
                motion && i === index ? 'premium-cinematic-playing' : undefined
              }
              style={{
                height: l.isPhone ? 285 : 340,
                overflow: 'hidden',
                position: 'relative',
              }}
            >
              {item.art ? (
                <ResponsiveArt
                  name={`premium/${item.art}`}
                  fit="cover"
                  alt={`Original AI-generated ${item.name} artwork: ${item.kind === 'image' ? 'a sculptural chrome and blue glass flower' : item.kind === 'video' ? 'a blue sports car in a cinematic violet cityscape' : 'a fictional space explorer at a luminous desert gateway'}`}
                  style={{ width: '100%', height: '100%' }}
                />
              ) : (
                <View
                  style={{
                    height: '100%',
                    justifyContent: 'center',
                    padding: 25,
                    gap: 30,
                  }}
                >
                  <View
                    style={{
                      flexDirection: 'row',
                      gap: 4,
                      height: 140,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {Array.from({ length: l.isPhone ? 32 : 44 }, (_, j) => (
                      <View
                        key={j}
                        testID={motion ? 'premium-wave-active' : 'premium-wave'}
                        style={{
                          width: 5,
                          borderRadius: 4,
                          height:
                            18 +
                            Math.abs(Math.sin(j * 0.66) * Math.cos(j * 0.17)) *
                              110,
                          backgroundColor: p.buttonInk,
                          opacity: 0.35 + (j % 3) * 0.25,
                        }}
                      />
                    ))}
                  </View>
                  <Text
                    style={[
                      s.caption,
                      { textAlign: 'center', color: p.buttonInk },
                    ]}
                  >
                    Your words. A new dimension.
                  </Text>
                </View>
              )}
              {item.kind === 'film' && (
                <View
                  style={{
                    position: 'absolute',
                    bottom: 18,
                    left: 18,
                    right: 18,
                    flexDirection: 'row',
                    gap: 8,
                  }}
                >
                  {[0, 1, 2].map((n) => (
                    <View
                      key={n}
                      style={{
                        height: 52,
                        width: 74,
                        borderRadius: 10,
                        overflow: 'hidden',
                        borderWidth: 1,
                        borderColor: hexToRgba(p.buttonInk, 0.5),
                      }}
                    >
                      <ResponsiveArt
                        name="premium/film-gateway"
                        fit="cover"
                        alt="Illustrative film storyboard frame"
                        style={{ width: '100%', height: '100%' }}
                      />
                    </View>
                  ))}
                </View>
              )}
            </View>
            <View
              style={{ padding: l.isPhone ? 26 : 34, gap: 18, flexGrow: 1 }}
            >
              <Text style={[s.small, { color: p.buttonInk, opacity: 0.84 }]}>
                {item.body}
              </Text>
              <Text style={[s.note, { color: p.buttonInk, opacity: 0.7 }]}>
                Original AI-generated artwork · Illustrative{' '}
                {item.kind === 'voice' ? 'waveform' : 'creative preview'}
              </Text>
              <View style={[s.between, { marginTop: 'auto' }]}>
                <Link
                  href={item.href as never}
                  style={[s.link, { color: p.buttonInk }]}
                >
                  Explore {item.name}
                  <Icon name="arrow-right" size={15} color={p.buttonInk} />
                </Link>
                {i > 0 && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      motion && index === i
                        ? 'Pause visual preview'
                        : item.kind === 'voice'
                          ? 'Animate waveform'
                          : 'Animate cinematic still'
                    }
                    onPress={() => {
                      setIndex(i);
                      setMotion((v) => !v);
                    }}
                    style={[
                      s.roundButton,
                      {
                        backgroundColor: hexToRgba(p.buttonInk, 0.1),
                        borderColor: hexToRgba(p.buttonInk, 0.3),
                      },
                    ]}
                  >
                    <Icon
                      name={motion && index === i ? 'pause' : 'play'}
                      color={p.buttonInk}
                    />
                  </Pressable>
                )}
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
      <View
        style={[
          s.between,
          { paddingHorizontal: l.gutter + (l.isPhone ? 8 : 34) },
        ]}
      >
        <Text style={s.caption}>
          Swipe to explore · {Math.min(index + 1, 4)} / 4
        </Text>
        <View style={s.row}>
          {[-1, 1].map((dir) => (
            <Pressable
              key={dir}
              accessibilityRole="button"
              accessibilityLabel={
                dir < 0
                  ? 'Previous creative showcase'
                  : 'Next creative showcase'
              }
              disabled={dir < 0 ? index === 0 : index >= 3}
              onPress={() => move(dir)}
              style={[
                s.roundButton,
                { opacity: (dir < 0 ? index === 0 : index >= 3) ? 0.4 : 1 },
              ]}
            >
              <Icon name={dir < 0 ? 'arrow-left' : 'arrow-right'} />
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}
const CHANNELS = ['Social', 'Email', 'SMS', 'WhatsApp', 'Ads'];
function MarketingScene() {
  const { s, l, t, p } = usePremiumDesign();
  const [channel, setChannel] = useState('Social');
  return (
    <Band
      art="none"
      style={{ backgroundColor: p.blue, paddingVertical: l.isPhone ? 76 : 110 }}
    >
      <View
        testID="marketing-theater"
        style={[s.split, { paddingHorizontal: l.isPhone ? 8 : 34 }]}
      >
        <View style={s.copy}>
          <Text style={[s.label, s.light]}>
            ONE CAMPAIGN. A WORLD OF CONNECTIONS.
          </Text>
          <Heading level={2} style={[s.h2, s.light]}>
            Show up.{`\n`}Stand out.{`\n`}Stay connected.
          </Heading>
          <Text style={[s.body, { color: p.buttonInk, opacity: 0.88 }]}>
            Turn a great idea into a coordinated campaign. Social posts, email,
            SMS, WhatsApp and advertising — brought together around your
            business.
          </Text>
          <Link href={ROUTES.social as never} style={[s.link, s.light]}>
            Explore connected marketing
            <Icon name="arrow-right" color={p.buttonInk} />
          </Link>
          <Text style={[s.note, s.light]}>
            Channel permissions, eligibility and recorded consent apply.
          </Text>
        </View>
        <View
          style={{
            width: l.isStacked ? '100%' : undefined,
            flexGrow: 1,
            flexShrink: 1,
            flexBasis: l.isStacked ? 'auto' : 0,
            minWidth: 0,
            gap: 20,
          }}
        >
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {CHANNELS.map((name) => (
              <Pressable
                key={name}
                accessibilityRole="button"
                aria-pressed={name === channel}
                onPress={() => setChannel(name)}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  minHeight: 44,
                  borderRadius: 24,
                  backgroundColor:
                    name === channel
                      ? p.buttonInk
                      : hexToRgba(p.buttonInk, 0.1),
                }}
              >
                <Text
                  style={[
                    s.caption,
                    {
                      color: name === channel ? p.blue : p.buttonInk,
                      fontWeight: '700',
                    },
                  ]}
                >
                  {name}
                </Text>
              </Pressable>
            ))}
          </View>
          <View
            key={channel}
            testID="premium-channel-preview"
            style={{
              borderRadius: 32,
              backgroundColor: t.surfaceRaised,
              padding: l.isPhone ? 20 : 28,
              gap: 18,
              boxShadow: `0 25px 70px ${hexToRgba(p.navy, 0.3)}`,
              transform: [{ rotate: l.isPhone ? '0deg' : '-2deg' }],
            }}
          >
            <View style={s.between}>
              <View style={s.row}>
                <AgentOrb />
                <View>
                  <Text style={s.text}>NOVA / STUDIO</Text>
                  <Text style={s.note}>
                    {channel} campaign · Sample business
                  </Text>
                </View>
              </View>
              <Icon name="ellipsis" />
            </View>
            {channel === 'Social' || channel === 'Ads' ? (
              <>
                <View
                  style={{
                    height: l.isPhone ? 260 : 340,
                    borderRadius: 20,
                    overflow: 'hidden',
                  }}
                >
                  <ResponsiveArt
                    name="premium/creative-bloom"
                    fit="cover"
                    alt="Sample marketing campaign featuring an original glass and chrome flower"
                    style={{ width: '100%', height: '100%' }}
                  />
                </View>
                <View style={s.row}>
                  <Icon name="heart" />
                  <Icon name="comment" />
                  <Icon name="paper-plane" />
                </View>
                <Text style={s.text}>Something extraordinary is blooming.</Text>
                <Text style={s.small}>
                  A fresh perspective. A new collection. A little more
                  possibility.
                </Text>
              </>
            ) : channel === 'Email' ? (
              <>
                <Text style={s.note}>TO · SAMPLE CONSENTED AUDIENCE</Text>
                <Text style={[s.h3, { fontSize: 32 }]}>
                  A new season.{`\n`}A fresh perspective.
                </Text>
                <ResponsiveArt
                  name="premium/creative-bloom"
                  fit="cover"
                  alt="Original campaign creative in a sample email"
                  style={{ height: 220, width: '100%', borderRadius: 16 }}
                />
                <View
                  style={{
                    padding: 16,
                    borderRadius: 40,
                    backgroundColor: p.blue,
                    alignItems: 'center',
                  }}
                >
                  <Text style={[s.text, s.light]}>Discover the collection</Text>
                </View>
              </>
            ) : (
              <View style={{ gap: 20, paddingVertical: 35 }}>
                <View
                  style={{
                    alignSelf: 'flex-start',
                    padding: 20,
                    borderRadius: 24,
                    borderBottomLeftRadius: 4,
                    backgroundColor: p.soft,
                    maxWidth: '95%',
                  }}
                >
                  <Text style={s.small}>
                    NOVA / STUDIO: A fresh perspective is here. Explore our
                    spring collection. Reply STOP to opt out.
                  </Text>
                </View>
                <Text style={s.note}>
                  {channel} illustrative draft · Consent and opt-out checks
                  required.
                </Text>
              </View>
            )}
            <View
              style={[
                s.between,
                { borderTopWidth: 1, borderColor: p.line, paddingTop: 14 },
              ]}
            >
              <Text style={s.note}>Prepared for review · Demonstration</Text>
              <Icon name="circle-check" />
            </View>
          </View>
        </View>
      </View>
    </Band>
  );
}
function PhoneScene() {
  const { s, l, t, p } = usePremiumDesign();
  const reduced = useReducedMotion();
  const [stage, setStage] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing || reduced || stage === 3) return;
    const id = setTimeout(
      () => setStage((n) => n + 1),
      stage === 1 ? 2200 : 3200,
    );
    return () => clearTimeout(id);
  }, [playing, reduced, stage]);
  const states = [
    'Ready for a new conversation',
    'Incoming sample call',
    'A warmer first hello',
    'The next step, captured',
  ];
  return (
    <View testID="premium-editorial-section" style={s.section}>
      <View
        testID="premium-phone-scene"
        style={[s.split, { gap: l.isPhone ? 40 : 80 }]}
      >
        <View style={[s.copy, {}]}>
          <Text style={s.label}>PHONE AGENT</Text>
          <Heading level={2} style={s.h2}>
            A first hello{`\n`}that feels like you.
          </Heading>
          <Text style={s.body}>
            Make every conversation count. Configure your Phone Agent with your
            business instructions, then review the call summary and what comes
            next.
          </Text>
          <View style={s.row}>
            <PrimaryButton
              label={
                stage === 0
                  ? 'Start call demo'
                  : stage === 3
                    ? 'Replay call demo'
                    : reduced
                      ? 'Next call stage'
                      : playing
                        ? 'Pause call demo'
                        : 'Resume call demo'
              }
              icon="phone"
              onPress={() => {
                if (stage === 0 || stage === 3) {
                  setStage(1);
                  setPlaying(true);
                } else if (reduced) setStage((n) => Math.min(3, n + 1));
                else setPlaying((v) => !v);
              }}
            />
            <SceneLink href={ROUTES.callAgent}>Explore Phone Agent</SceneLink>
          </View>
          <Text style={s.note}>
            Simulated call · No call is placed and no credits are used.
          </Text>
        </View>
        <View
          style={{
            width: l.isStacked ? '100%' : undefined,
            flexGrow: 1,
            flexShrink: 1,
            flexBasis: l.isStacked ? 'auto' : 0,
            height: l.isPhone ? 580 : 650,
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          <View
            testID="premium-phone-halo"
            style={{
              position: 'absolute',
              width: l.isPhone ? 310 : 460,
              height: l.isPhone ? 310 : 460,
              borderRadius: 230,
              backgroundColor: p.soft,
              borderWidth: 1,
              borderColor: p.line,
            }}
          />
          <View
            testID="premium-phone-device"
            style={{
              width: l.isPhone ? 270 : 310,
              borderRadius: 48,
              borderWidth: 6,
              borderColor: hexToRgba(t.text, 0.13),
              backgroundColor: p.navy,
              padding: 24,
              gap: 26,
              alignItems: 'center',
              boxShadow: `22px 30px 70px ${p.shadow}`,
              transform: [{ rotate: l.isPhone ? '-4deg' : '-8deg' }],
            }}
          >
            <View
              style={{
                width: 90,
                height: 7,
                borderRadius: 5,
                backgroundColor: hexToRgba(p.buttonInk, 0.25),
                marginBottom: 14,
              }}
            />
            <Text style={[s.note, s.light]}>FLOWAGENT · DEMONSTRATION</Text>
            <AgentOrb large />
            <Text
              role="status"
              style={[
                s.h3,
                {
                  color: p.buttonInk,
                  fontSize: 27,
                  lineHeight: 34,
                  textAlign: 'center',
                },
              ]}
            >
              {states[stage]}
            </Text>
            <Text
              style={[
                s.note,
                { color: p.buttonInk, opacity: 0.65, textAlign: 'center' },
              ]}
            >
              NOVA / STUDIO{`\n`}
              {stage === 2
                ? '“Hi, how can I help you today?”'
                : stage === 3
                  ? 'Sample summary ready for review'
                  : 'Your business. Your voice.'}
            </Text>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 5,
                height: 70,
              }}
            >
              {Array.from({ length: 22 }, (_, i) => (
                <View
                  key={i}
                  testID={
                    playing && stage === 2
                      ? 'premium-wave-active'
                      : 'premium-wave'
                  }
                  style={{
                    width: 4,
                    height: 10 + Math.abs(Math.sin(i * 1.3)) * 42,
                    borderRadius: 4,
                    backgroundColor: i % 3 ? p.buttonInk : p.amber,
                    opacity: 0.65,
                  }}
                />
              ))}
            </View>
            <View
              style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                backgroundColor: p.blue,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 12,
              }}
            >
              <Icon
                name={stage === 3 ? 'check' : 'phone'}
                color={p.buttonInk}
                size={26}
              />
            </View>
          </View>
          <View
            style={[
              s.glass,
              {
                position: 'absolute',
                bottom: 10,
                right: l.isPhone ? 0 : 10,
                width: l.isPhone ? 230 : 290,
                padding: 20,
                gap: 8,
              },
            ]}
          >
            <View style={s.row}>
              <Icon name="file-lines" />
              <Text style={s.text}>A conversation, connected.</Text>
            </View>
            <Text style={s.caption}>
              {stage === 3
                ? 'Sample summary: a customer asked about the spring collection. Follow-up is ready to review.'
                : 'Calls, summaries and follow-ups in one workspace.'}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}
function AutomationScene() {
  const { s, l, t, p } = usePremiumDesign();
  return (
    <Band
      art="none"
      style={{
        backgroundColor: t.ground === 'dark' ? t.surface : p.lavender,
        paddingVertical: 0,
      }}
    >
      <View
        style={[
          s.section,
          { paddingHorizontal: l.isPhone ? 8 : 34, paddingBottom: 20 },
        ]}
      >
        <View testID="premium-scene-split" style={s.split}>
          <View style={s.copy}>
            <Text style={s.label}>FLOWAGENT + AUTOMATIONS</Text>
            <Heading level={2} style={s.h2}>
              Less busywork.{`\n`}More possibility.
            </Heading>
            <Text style={s.body}>
              Your business is connected. Your work should be, too. Give
              FlowAgent a goal and see how your capabilities can work together.
            </Text>
            <SceneLink href={ROUTES.customAutomation}>
              Explore automations
            </SceneLink>
          </View>
          <View
            testID="premium-floating-art"
            style={{
              width: l.isStacked ? '100%' : undefined,
              flexGrow: 1,
              flexShrink: 1,
              flexBasis: l.isStacked ? 'auto' : 0,
              height: l.isPhone ? 340 : 540,
            }}
          >
            <ResponsiveArt
              name="premium/automation-orbit"
              alt="Original 3D automation sculpture with floating glass objects connected to a central intelligence sphere"
              style={{ width: '100%', height: '100%' }}
            />
          </View>
        </View>
      </View>
      <WorkflowDemo />
    </Band>
  );
}
function CommerceScene() {
  const { s, l, p } = usePremiumDesign();
  const [active, setActive] = useState('FlowShop');
  const copy =
    active === 'FlowShop'
      ? 'Your products. Your storefront. A business that’s open to possibility.'
      : active === 'Websites & SEO'
        ? 'Build a home for your business and manage your presence on the web.'
        : active === 'ListSmartly'
          ? 'Review local listings and visibility using recorded sources.'
          : 'Bring leads, customer context and your next business decisions into view.';
  return (
    <View testID="premium-editorial-section" style={s.section}>
      <View testID="premium-scene-split" style={s.split}>
        <View style={s.copy}>
          <Text style={s.label}>BEYOND THE CAMPAIGN</Text>
          <Heading level={2} style={s.h2}>
            Build a business.{`\n`}Not a patchwork.
          </Heading>
          <Text style={s.body}>
            Your website. Your storefront. Your customers. Your local presence.
            Room to grow, with everything moving together.
          </Text>
          <View style={{ gap: 0 }}>
            {[
              ['FlowShop', ROUTES.flowshop],
              ['Websites & SEO', ROUTES.websiteBuilder],
              ['ListSmartly', ROUTES.listsmartly],
              ['Leads & customers', ROUTES.product],
            ].map(([name, href]) => (
              <View
                key={name}
                style={{
                  borderBottomWidth: 1,
                  borderColor: p.line,
                  paddingVertical: 14,
                  gap: 14,
                }}
              >
                <Pressable
                  accessibilityRole="button"
                  aria-expanded={active === name}
                  onPress={() => setActive(name)}
                  style={[s.between, { minHeight: 48 }]}
                >
                  <Text style={[s.h3, { fontSize: l.isPhone ? 26 : 30 }]}>
                    {name}
                  </Text>
                  <Icon name={active === name ? 'minus' : 'plus'} />
                </Pressable>
                {active === name && (
                  <View>
                    <Text style={s.small}>{copy}</Text>
                    <SceneLink href={href}>Explore {name}</SceneLink>
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>
        <View
          testID="premium-commerce-scene"
          style={{
            flexGrow: 1,
            flexShrink: 1,
            flexBasis: l.isStacked ? 'auto' : 0,
            width: l.isStacked ? '100%' : undefined,
            height: l.isPhone ? 430 : 650,
            position: 'relative',
          }}
        >
          <View
            testID="premium-floating-art"
            style={{ position: 'absolute', inset: 0 } as ViewStyle}
          >
            <ResponsiveArt
              name="premium/commerce-glass"
              alt="Original premium glass shopping bag sculpture with chrome handles, a blue cube and amber sphere"
              style={{ width: '100%', height: '100%' }}
            />
          </View>
          <View
            style={[
              s.glass,
              {
                position: 'absolute',
                bottom: 18,
                left: 0,
                right: l.isPhone ? 30 : 75,
                padding: 22,
                gap: 10,
              },
            ]}
          >
            <Text style={s.label}>YOUR NEXT CHAPTER</Text>
            <Text style={s.h3}>{active}</Text>
            <Text style={s.caption}>One connected business experience.</Text>
          </View>
        </View>
      </View>
    </View>
  );
}
function BusinessScene() {
  const { s, l, t } = usePremiumDesign();
  return (
    <Band
      art="none"
      style={{
        backgroundColor: t.surface,
        paddingVertical: l.isPhone ? 70 : 100,
      }}
    >
      <View style={{ gap: 35, paddingHorizontal: l.isPhone ? 8 : 34 }}>
        <Reveal style={{ gap: 22, alignItems: 'center' }}>
          <Text style={s.label}>A CLEARER PICTURE. A SMARTER NEXT MOVE.</Text>
          <Heading level={2} style={[s.h2, { textAlign: 'center' }]}>
            See the big picture.{`\n`}Move with confidence.
          </Heading>
          <Text style={[s.body, { textAlign: 'center' }]}>
            Business analytics, connected activity and FlowAgent insights — so
            your next decision starts with context.
          </Text>
        </Reveal>
        <Dashboard />
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'center',
            gap: 24,
            flexWrap: 'wrap',
          }}
        >
          <SceneLink href={ROUTES.analytics}>Business Analytics</SceneLink>
          <SceneLink href={ROUTES.aiStudio}>Media Library</SceneLink>
          <SceneLink href={ROUTES.flowLearner}>FlowLearner</SceneLink>
        </View>
        <Text style={[s.note, { textAlign: 'center' }]}>
          Interactive demonstration · All figures are sample data.
        </Text>
      </View>
    </Band>
  );
}
function PremiumPricing() {
  const { s, l, t, p } = usePremiumDesign();
  const [annual, setAnnual] = useState(false);
  return (
    <View testID="premium-editorial-section" style={s.section}>
      <Reveal style={{ gap: 22, alignItems: 'center' }}>
        <Text style={s.label}>A PLAN FOR YOUR NEXT CHAPTER</Text>
        <Heading level={2} style={[s.h2, { textAlign: 'center' }]}>
          Start with possibility.{`\n`}Grow at your pace.
        </Heading>
        <View
          style={{
            flexDirection: 'row',
            borderWidth: 1,
            borderColor: p.line,
            borderRadius: 40,
            padding: 5,
            backgroundColor: t.surfaceRaised,
          }}
        >
          {[false, true].map((value) => (
            <Pressable
              key={String(value)}
              accessibilityRole="button"
              aria-pressed={annual === value}
              onPress={() => setAnnual(value)}
              style={{
                minHeight: 48,
                paddingHorizontal: 24,
                borderRadius: 30,
                justifyContent: 'center',
                backgroundColor: annual === value ? p.blue : undefined,
              }}
            >
              <Text
                style={[
                  s.text,
                  { color: annual === value ? p.buttonInk : t.text },
                ]}
              >
                {value ? 'Yearly' : 'Monthly'}
              </Text>
            </Pressable>
          ))}
        </View>
      </Reveal>
      <View
        testID="premium-pricing-row"
        style={{ flexDirection: l.isCompact ? 'column' : 'row', gap: 24 }}
      >
        {PUBLIC_BILLING_PLANS.map((plan) => (
          <View
            key={plan.id}
            testID="public-pricing-plan"
            style={[
              s.glass,
              {
                padding: l.isPhone ? 28 : 34,
                borderRadius: 32,
                flexGrow: 1,
                flexShrink: 1,
                flexBasis: l.isCompact ? 'auto' : 0,
                minWidth: 0,
                gap: 22,
                borderColor: plan.featured ? p.accent : p.line,
                borderWidth: plan.featured ? 2 : 1,
              },
            ]}
          >
            <View style={s.between}>
              <Icon name={plan.icon} size={27} />
              {plan.badge && (
                <Text style={[s.note, { color: p.accent }]}>{plan.badge}</Text>
              )}
            </View>
            <Heading level={3} style={s.h3}>
              {plan.name}
            </Heading>
            <Text style={s.small}>{plan.blurb}</Text>
            <View
              style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}
            >
              <Text
                testID={`premium-price-${plan.id}`}
                style={[
                  s.display,
                  { fontSize: 60, lineHeight: 70, letterSpacing: -3 },
                ]}
              >
                {plan.price === 0
                  ? '$0'
                  : `$${annual ? plan.yearlyPrice : plan.price}`}
              </Text>
              <Text style={s.caption}>/{annual ? 'year' : 'month'}</Text>
            </View>
            <Text style={[s.text, { color: p.accent }]}>{plan.credits}</Text>
            <View style={{ gap: 14, flexGrow: 1 }}>
              {plan.features.map((feature) => (
                <View
                  style={[s.row, { alignItems: 'flex-start' }]}
                  key={feature}
                >
                  <Icon name="check" size={15} />
                  <Text style={[s.small, { flexShrink: 1 }]}>{feature}</Text>
                </View>
              ))}
            </View>
            <PrimaryButton
              label="Create account"
              full
              size="lg"
              webHref={AUTH.register}
              onPress={goToRegister}
            />
          </View>
        ))}
      </View>
      <Text style={s.caption}>
        Included credits reset monthly; purchased credits carry over. Yearly
        billing releases the same monthly allowance. Manage your subscription in
        Billing.
      </Text>
      <SceneLink href={ROUTES.pricing}>Compare all plan details</SceneLink>
    </View>
  );
}
function Closing({ onAsk }: { onAsk: () => void }) {
  const { s, l, p } = usePremiumDesign();
  return (
    <View testID="premium-editorial-section" style={s.section}>
      <GradientFrame style={{ borderRadius: 40 }}>
        <View
          style={{
            backgroundColor: p.navy,
            borderRadius: 38,
            padding: l.isPhone ? 32 : 70,
            gap: 30,
            overflow: 'hidden',
          }}
        >
          <View
            testID="premium-closing-glow"
            pointerEvents="none"
            style={{ position: 'absolute', inset: 0 } as ViewStyle}
          />
          <Text style={[s.label, s.light]}>YOUR AMBITION HAS COMPANY.</Text>
          <Heading level={2} style={[s.h2, s.light]}>
            Let’s make your{`\n`}next move matter.
          </Heading>
          <Text style={[s.body, { color: p.buttonInk, opacity: 0.8 }]}>
            One workspace for the business you’re building. One AI partner to
            help you bring it together.
          </Text>
          <ButtonRow>
            <PrimaryButton
              label="Create your account"
              size="lg"
              webHref={AUTH.register}
              onPress={goToRegister}
            />
            <SecondaryButton
              label="Ask FlowAgent"
              size="lg"
              icon="wand-magic-sparkles"
              onPress={onAsk}
            />
          </ButtonRow>
          <View style={[s.row, { marginTop: 10 }]}>
            <Icon name="shield-halved" color={p.amber} />
            <Text style={[s.caption, s.light]}>
              Your permissions. Your approvals. Your control.
            </Text>
          </View>
          <Link href={ROUTES.security as never} style={[s.link, s.light]}>
            Explore security and governance
            <Icon name="arrow-right" color={p.buttonInk} />
          </Link>
        </View>
      </GradientFrame>
    </View>
  );
}
export function PremiumHome() {
  const [composerOpen, setComposerOpen] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);
  const ask = () => setComposerOpen(true);
  return (
    <>
      <PremiumMotionStyles paused={motionPaused} />
      <PageShell
        presentation="premium"
        onAskFlowAgent={ask}
        overlay={
          <FlowAgentComposer
            open={composerOpen}
            onOpenChange={setComposerOpen}
            motionPaused={motionPaused}
            onToggleMotion={() => setMotionPaused((v) => !v)}
          />
        }
        title="The Agentic Business Operating System"
        description="An agentic system that understands goals, coordinates tools and specialized agents, executes work within defined authority, and improves from verified results."
        cta={false}
        footer="compact"
        jsonLd={[organizationJsonLd(), webSiteJsonLd()]}
      >
        <Hero />
        <CreativeCarousel />
        <MarketingScene />
        <PhoneScene />
        <AutomationScene />
        <CommerceScene />
        <BusinessScene />
        <PremiumPricing />
        <Closing onAsk={ask} />
      </PageShell>
    </>
  );
}
