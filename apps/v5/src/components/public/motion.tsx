import { useTokens } from '@/theme/v5-theme-provider';
import { premiumTokens, hexToRgba } from '@/theme/tokens';
import {
  createElement,
  createContext,
  useContext,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { Platform, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion as useSystemReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

/**
 * Motion primitives for the public page.
 *
 * Two rules shape everything here:
 *
 * 1. **The page must be readable without JavaScript.** Static rendering emits
 *    the HTML on the server, so a reveal that starts at `opacity: 0` would ship
 *    an invisible page to crawlers and to anyone whose bundle fails. Every
 *    element therefore renders *revealed*, and is only pushed back to its
 *    hidden state on the client's first intersection observation when it is
 *    actually below the fold.
 * 2. **`prefers-reduced-motion` wins.** When it is set nothing moves at all;
 *    the content is simply there.
 */

const ENTER_DURATION = 520;
const EASE = Easing.out(Easing.cubic);

export function useReducedMotion() { const system = useSystemReducedMotion(); const paused = useContext(PublicMotionContext); return system || paused; }

// One session-scoped public motion preference; it never touches business state or provider APIs.
let publicMotionPaused = false;
const motionPreferenceListeners = new Set<() => void>();
const subscribeMotionPreference = (listener: () => void) => { motionPreferenceListeners.add(listener); return () => { motionPreferenceListeners.delete(listener); }; };
export function usePublicMotionPreference() {
 const paused = useSyncExternalStore(subscribeMotionPreference, () => publicMotionPaused, () => false);
 const setPaused = useCallback((next: boolean | ((value: boolean) => boolean)) => {
  publicMotionPaused = typeof next === 'function' ? next(publicMotionPaused) : next;
  motionPreferenceListeners.forEach(listener => listener());
 }, []);
 return [paused, setPaused] as const;
}
const PublicMotionContext=createContext(false);
export function PublicMotionProvider({paused,children}:{paused:boolean;children:ReactNode}) {
  return <PublicMotionContext.Provider value={paused}>{children}</PublicMotionContext.Provider>;
}
export const usePublicMotionPaused=()=>useContext(PublicMotionContext);


/** Reusable visibility snapshot for resource-conscious scene motion. */
export function useSceneVisible(ref:RefObject<unknown>) {
  const [visible,setVisible]=useState(false);
  useEffect(()=>{if(Platform.OS!=='web'||!ref.current||typeof IntersectionObserver==='undefined')return;const observer=new IntersectionObserver(entries=>setVisible(entries.some(entry=>entry.isIntersecting)),{threshold:.1});observer.observe(ref.current as Element);return()=>observer.disconnect();},[ref]);
  return visible;
}

type HostNode = {
  getBoundingClientRect?: () => { top: number; bottom: number };
};

const canObserve = () =>
  Platform.OS === 'web' && typeof IntersectionObserver !== 'undefined';

/**
 * Fires once when the node first scrolls into view. `IntersectionObserver` with
 * a null root already accounts for clipping by the ScrollView, so there is no
 * need to hunt for the scroll container.
 */
export function useInView(
  onEnter: () => void,
  { threshold = 0.15, once = true } = {},
) {
  const ref = useRef<unknown>(null);
  const handler = useRef(onEnter);
  handler.current = onEnter;

  useEffect(() => {
    if (!canObserve()) return;
    const node = ref.current as Element | null;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          handler.current();
          if (once) observer.disconnect();
        });
      },
      { threshold },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, once]);

  return ref;
}

export type RevealProps = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** ms before this element starts, for staggering a group */
  delay?: number;
  /** Animation duration; defaults to the shared entrance timing. */
  duration?: number;
  testID?: string;
  /** how far it travels, in px */
  distance?: number;
  /** 'scroll' waits for the element to enter the viewport; 'enter' runs on mount */
  mode?: 'scroll' | 'enter';
  /** slight scale-up alongside the fade */
  scale?: boolean;
};

export function Reveal({
  children,
  style,
  delay = 0,
  duration = ENTER_DURATION,
  testID,
  distance = 20,
  mode = 'scroll',
  scale = false,
}: RevealProps) {
  const reduced = useReducedMotion();
  const progress = useSharedValue(1); // revealed by default — see the note above
  const host = useRef<unknown>(null);

  const play = useCallback(() => {
    progress.value = withDelay(
      delay,
      withTiming(1, { duration, easing: EASE }),
    );
  }, [delay, duration, progress]);

  useEffect(() => {
    if (reduced || !canObserve()) return;
    const node = host.current as Element | null;
    if (!node) return;

    if (mode === 'enter') {
      progress.value = 0;
      play();
      return;
    }

    // Read the browser's intersection result after layout. Reading every
    // element's box between style writes during hydration forces reflows.
    let initial = true;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (initial) {
            initial = false;
            if (entry.isIntersecting) observer.disconnect();
            else progress.value = 0;
            return;
          }
          if (!entry.isIntersecting) return;
          play();
          observer.disconnect();
        });
      },
      { threshold: 0.12 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [mode, play, progress, reduced]);

  const animated = useAnimatedStyle(() => {
    const p = progress.value;
    return {
      opacity: p,
      transform: scale
        ? [{ translateY: (1 - p) * distance }, { scale: 0.97 + p * 0.03 }]
        : [{ translateY: (1 - p) * distance }],
    };
  }, [distance, scale]);

  return (
    <Animated.View
      ref={host as never}
      testID={testID}
      style={[style, animated]}
    >
      {children}
    </Animated.View>
  );
}

/**
 * Staggered variant: renders each child in its own Reveal, `step` ms apart.
 * Children keep their own layout — the wrapper is display-contents-ish (a plain
 * View with the supplied style), so pass the row/column style you would have
 * put on the container.
 */
export function Stagger({
  children,
  style,
  step = 90,
  delay = 0,
  distance = 20,
  mode = 'scroll',
}: Omit<RevealProps, 'children'> & {
  children: React.ReactNode[];
  step?: number;
}) {
  return (
    <>
      {children.map((child, index) => (
        <Reveal
          key={index}
          style={style}
          delay={delay + index * step}
          distance={distance}
          mode={mode}
        >
          {child}
        </Reveal>
      ))}
    </>
  );
}

/**
 * Counts a number up once its host scrolls into view. Returns the live value
 * plus the ref to attach to whatever should trigger it.
 *
 * The final value is the initial state, so a non-JS render shows the real
 * figure rather than a zero.
 */
export function useCountUp(
  target: number,
  { duration = 1100, decimals = 0 } = {},
) {
  const reduced = useReducedMotion();
  const [value, setValue] = useState(target);
  const started = useRef(false);
  const frame = useRef<number | null>(null);

  const start = useCallback(() => {
    if (started.current || reduced) return;
    started.current = true;
    const from = 0;
    const begin = typeof performance === 'undefined' ? 0 : performance.now();
    const factor = 10 ** decimals;
    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - begin) / duration);
      // easeOutCubic
      const eased = 1 - (1 - elapsed) ** 3;
      setValue(Math.round((from + (target - from) * eased) * factor) / factor);
      if (elapsed < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [decimals, duration, reduced, target]);

  useEffect(
    () => () => {
      if (frame.current != null) cancelAnimationFrame(frame.current);
    },
    [],
  );

  const ref = useInView(start);

  useLayoutEffect(() => {
    if (reduced || !canObserve()) return;
    const node = ref.current as (Element & HostNode) | null;
    if (!node || typeof node.getBoundingClientRect !== 'function') return;
    // Below the fold: hold at zero until it is scrolled to. On screen already:
    // run straight away.
    const rect = node.getBoundingClientRect();
    const viewport = typeof window === 'undefined' ? 0 : window.innerHeight;
    if (rect.top < viewport) start();
    else setValue(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  return { value, ref };
}

/** Grows a bar from its baseline when scrolled to — for sparklines and meters. */
export function useGrowIn({ duration = 700, delay = 0 } = {}) {
  const reduced = useReducedMotion();
  const progress = useSharedValue(1);
  const host = useRef<unknown>(null);

  useLayoutEffect(() => {
    if (reduced || !canObserve()) return;
    const node = host.current as (Element & HostNode) | null;
    if (!node || typeof node.getBoundingClientRect !== 'function') return;
    const rect = node.getBoundingClientRect();
    const viewport = typeof window === 'undefined' ? 0 : window.innerHeight;
    const run = () => {
      progress.value = withDelay(
        delay,
        withTiming(1, { duration, easing: EASE }),
      );
    };
    progress.value = 0;
    if (rect.top < viewport * 0.92) {
      run();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          run();
          observer.disconnect();
        });
      },
      { threshold: 0.2 },
    );
    observer.observe(node);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  return { progress, ref: host };
}

export { Animated };

/** Shared premium motion vocabulary. Review roots are scoped per route;
 * the classic presentation and authenticated applications are unaffected. */
export function PremiumMotionStyles({
  paused = false,
  scope: requestedScope,
}: { paused?: boolean; scope?: string } = {}) {
  const t = useTokens();
  const p = premiumTokens(t);
  if (Platform.OS !== 'web') return null;
  const scope = requestedScope ?? '[data-testid="premium-home"]';
  return createElement(
    'style',
    { 'data-premium-motion': true },
    `
    ${scope} { background: ${p.canvas} !important; }
    ${scope} main { background:
      radial-gradient(ellipse 70% 600px at 20% 0%, ${hexToRgba(p.blue, t.ground === 'dark' ? 0.23 : 0.1)}, transparent),
      radial-gradient(ellipse 60% 650px at 85% 200px, ${hexToRgba(p.violet, t.ground === 'dark' ? 0.22 : 0.09)}, transparent), ${p.canvas}; }
    ${scope} header { background: ${hexToRgba(t.surface, 0.82)} !important; backdrop-filter: blur(22px); transition: box-shadow .3s, background .3s; box-shadow: 0 3px 30px ${p.shadow}; }
    ${scope} #fs-header-row { min-height: 78px; transition: min-height .25s; }
    ${scope}#premium-scrolled #fs-header-row { min-height: 68px; }
    ${scope}#premium-scrolled header { box-shadow: 0 8px 35px ${p.shadow}; }
    ${scope} [data-testid="public-growth-cta"] { background-image: linear-gradient(115deg, ${p.navy}, ${p.blue}, ${p.violet}) !important; border: 1px solid ${p.line}; border-radius: 24px; }
    ${scope} [data-testid="public-growth-copy"] * { color: ${p.buttonInk} !important; }

    ${scope} [data-testid="public-mega-panel"] { backdrop-filter: blur(24px); background: ${hexToRgba(t.surface, 0.96)}; animation: fs-menu-in .22s ease both; box-shadow: 0 20px 65px ${p.shadow}; }
    ${scope} #fs-header-navigation a { transition: background .2s, transform .2s; }
    ${scope} #fs-header-navigation a:hover { transform: translateY(-1px); }
    ${scope} [data-testid="public-primary-button"], ${scope} [data-testid="public-secondary-button"] { isolation: isolate; border-radius: 12px !important; transition: transform .22s, box-shadow .22s; }
    ${scope} [data-testid="public-primary-button"] { border: 1px solid ${hexToRgba(p.blue, 0.5)}; box-shadow: 0 5px 20px ${hexToRgba(p.blue, 0.2)}; }
    ${scope} [data-testid="public-primary-button"] > div { background-image: linear-gradient(110deg, ${p.blue}, ${p.violet}, ${p.blue}) !important; background-size: 200% 100%; transition: background-position .5s; }
    ${scope} [data-testid="public-primary-button"] > div > * { color: ${p.buttonInk} !important; }
    ${scope} [data-testid="public-primary-button"]::after { content: ''; pointer-events: none; position: absolute; inset: 0; z-index: 1; background: linear-gradient(110deg, transparent 30%, ${hexToRgba(p.buttonInk, 0.22)} 50%, transparent 70%); transform: translateX(-120%); transition: transform .6s; }
    ${scope} [data-testid="public-primary-button"]:hover::after { transform: translateX(120%); }
    ${scope} [data-testid="public-primary-button"]:hover > div { background-position: 100% 0; }
    ${scope} [data-testid="public-primary-button"]:hover, ${scope} [data-testid="public-secondary-button"]:hover { transform: translateY(-3px); box-shadow: 0 9px 26px ${p.shadow}; }
    ${scope} [data-testid="public-primary-button"]:active, ${scope} [data-testid="public-secondary-button"]:active { transform: translateY(1px) scale(.98); }
    ${scope} [aria-disabled="true"] { opacity: .5; pointer-events: none; }
    ${scope} [data-testid="premium-demo-result"] { animation: fs-menu-in .3s ease both; }
    ${scope} [data-testid="premium-orb"] { animation: fs-orb-breathe 5s ease-in-out 1; }
    ${scope} [data-testid="premium-chart-line"] { stroke-dasharray: 700; animation: fs-chart-draw 1.8s ease both; }
    ${scope} [data-testid="premium-doughnut"] { transition: transform .6s; }
    ${scope} [data-testid="premium-doughnut"]:hover { transform: rotateX(8deg) rotateZ(-12deg) translateY(-4px); }
    ${scope} [data-testid="premium-dashboard"] { backdrop-filter: blur(18px); position: relative; }
    ${scope} [data-testid="premium-metric"], ${scope} [data-testid="premium-capability-card"], ${scope} [data-testid="public-pricing-plan"] { transition: box-shadow .25s, border-color .25s; }
    ${scope} [data-testid="premium-metric"]:hover, ${scope} [data-testid="premium-capability-card"]:hover, ${scope} [data-testid="public-pricing-plan"]:hover { border-color: ${p.accent}; box-shadow: 0 12px 35px ${p.shadow}; }
    ${scope} [data-testid="public-pricing-plan"] { border-radius: 22px; background: ${p.glass}; box-shadow: 0 10px 45px ${p.shadow}; }
    ${scope} footer { margin-top: 48px; padding-top: 48px; border-top: 1px solid ${p.line}; }
    ${scope} button:focus-visible, ${scope} a:focus-visible, ${scope} [role="button"]:focus-visible { outline: 3px solid ${p.accent}; outline-offset: 4px; }
    ${scope} [data-testid="premium-atmosphere"] { background: radial-gradient(circle at 13% 22%, ${hexToRgba(p.blue, 0.4)} 0 2px, transparent 3px), radial-gradient(circle at 88% 42%, ${hexToRgba(p.violet, 0.4)} 0 2px, transparent 3px), radial-gradient(circle at 22% 74%, ${hexToRgba(p.amber, 0.4)} 0 2px, transparent 3px); animation: fs-light-drift 5s ease-in-out 1; }
    @keyframes fs-light-drift { 0%,100% { transform: translateY(0); opacity: .45; } 50% { transform: translateY(-15px); opacity: 1; } }
    @media (max-width: 1023px) { ${scope} [data-testid="premium-sidebar"] { display: none; } }
    @media (max-width: 1119px) {
      ${scope} [data-testid="premium-bento"], ${scope} [data-testid="premium-split"], ${scope} [data-testid="premium-panels"] { flex-direction: column !important; }
    }
    @media (max-width: 1119px) {
      ${scope} [data-testid="premium-bento"] > div, ${scope} [data-testid="premium-split"] > div, ${scope} [data-testid="premium-panels"] > div { flex-basis: auto !important; flex-shrink: 0 !important; }
    }
    @media (max-width: 639px) {
      ${scope} [data-testid="premium-hero"] h1 { font-size: 43px !important; line-height: 49px !important; letter-spacing: -2px !important; }
      ${scope} [data-testid="premium-metrics"] { flex-direction: column !important; }
      ${scope} #premium-stage-flow { flex-direction: column !important; }
      ${scope} #premium-stage-flow > button, ${scope} [data-testid="premium-metrics"] > div { flex-basis: auto !important; flex-shrink: 0 !important; }
    }
    ${scope} [data-testid="premium-border-beam"]::before { content:''; position:absolute; inset:-100%; background:conic-gradient(from 0deg, ${p.blue}, ${p.violet}, ${p.buttonInk}, ${p.blue}, ${p.violet}); animation:fs-beam-turn 8s linear infinite; }
    ${scope} [data-testid="ask-flowagent-nav"] { border:2px solid transparent !important; background:linear-gradient(${t.surface},${t.surface}) padding-box,conic-gradient(from var(--fs-beam-angle),${p.blue},${p.violet},${p.blue}) border-box; animation:fs-beam-angle 5s linear infinite; box-shadow:0 3px 20px ${hexToRgba(p.violet, 0.12)}; }
    ${scope} [data-testid="premium-hero-rebuilt"] { position:relative; }
    ${scope} [data-testid="premium-aurora"], ${scope} [data-testid="premium-closing-glow"] { background:radial-gradient(ellipse at 45% 40%,${hexToRgba(p.blue, 0.2)},transparent 60%),radial-gradient(ellipse at 65% 65%,${hexToRgba(p.violet, 0.23)},transparent 65%); animation:fs-aurora 12s ease-in-out infinite alternate; }
    ${scope} [data-testid="premium-floating-art"] { animation:fs-sculpture-float 9s ease-in-out infinite; }
    ${scope} [data-testid="premium-hero-float-a"] { animation:fs-glass-float 8s ease-in-out infinite; backdrop-filter:blur(20px); }
    ${scope} [data-testid="premium-hero-float-b"] { animation:fs-glass-float 9s -3s ease-in-out infinite reverse; backdrop-filter:blur(20px); }
    ${scope} [data-testid="premium-carousel"] { scroll-snap-type:x mandatory; scroll-behavior:smooth; }
    ${scope} [data-testid="premium-editorial-card"] { scroll-snap-align:start; transition:translate .35s,box-shadow .35s; }
    ${scope} [data-testid="premium-editorial-card"]:hover { translate:0 -6px; box-shadow:0 25px 65px ${p.shadow}; }
    ${scope} [data-testid="premium-editorial-card"] img { transition:transform .8s; }
    ${scope} [data-testid="premium-editorial-card"]:hover img { transform:scale(1.035); }
    ${scope} [data-testid="premium-cinematic-playing"] img { animation:fs-cinematic-pan 9s ease-in-out infinite alternate; }
    ${scope} [data-testid="premium-wave-active"] { animation:fs-wave .8s ease-in-out infinite alternate; transform-origin:center; }
    ${scope} [data-testid="premium-wave-active"]:nth-child(3n) { animation-delay:-.4s; }
    ${scope} [data-testid="premium-wave-active"]:nth-child(3n+1) { animation-delay:-.2s; }
    ${scope} [data-testid="premium-channel-preview"] { animation:fs-menu-in .35s ease both; }
    ${scope} [data-testid="flowagent-composer-panel"] { transition:opacity .22s, transform .22s; }
    @starting-style { ${scope} [data-testid="flowagent-composer-panel"] { opacity:0; transform:translateY(12px); } }
    ${scope} [data-testid="flowagent-composer-frame"] { backdrop-filter:blur(24px); }
    ${scope} [data-testid="public-primary-button"] { border-radius:50px !important; }
    ${scope} [data-testid="public-secondary-button"] { border-radius:50px !important; }
    ${scope} footer { padding-bottom:110px; }
    ${scope} [data-testid="public-page-scroll"] { scroll-padding:100px 0 145px; }
    ${scope} a, ${scope} button, ${scope} input { scroll-margin-top:100px; scroll-margin-bottom:145px; }

    @property --fs-beam-angle { syntax:'<angle>'; initial-value:0deg; inherits:false; }
    @keyframes fs-beam-angle { to { --fs-beam-angle:360deg; } }
    @keyframes fs-beam-turn { to { transform:rotate(360deg); } }
    @keyframes fs-sculpture-float { 0%,100% { transform:translateY(0) rotate(-2deg); } 50% { transform:translateY(-18px) rotate(2deg); } }
    @keyframes fs-glass-float { 0%,100% { transform:translateY(0); } 50% { transform:translateY(12px); } }
    @keyframes fs-aurora { from { transform:translate(-4%,0) scale(.96); opacity:.6; } to { transform:translate(4%,4%) scale(1.06); opacity:1; } }
    @keyframes fs-cinematic-pan { from { transform:scale(1); } to { transform:scale(1.15) translateX(-2%); } }
    @keyframes fs-wave { from { transform:scaleY(.35); } to { transform:scaleY(1); } }
    ${paused ? `${scope} *, ${scope} *::before, ${scope} *::after { animation-play-state:paused !important; }` : ''}
    ${scope} [data-testid="premium-hero-composition"] { display:grid !important; grid-template-columns:minmax(0,1fr) minmax(0,1fr); column-gap:22px !important; row-gap:24px !important; }
    ${scope} [data-testid="premium-hero-eyebrow"] { grid-column:1; grid-row:1; justify-self:start; width:fit-content !important; max-width:100%; }
    ${scope} [data-testid="premium-hero-title"] { grid-column:1; grid-row:2; min-width:0; }
    ${scope} [data-testid="premium-hero-body"] { grid-column:1; grid-row:3; min-width:0; }
    ${scope} [data-testid="premium-hero-actions"] { grid-column:1; grid-row:4; min-width:0; }
    ${scope} [data-testid="premium-hero-note"] { grid-column:1; grid-row:5; }
    ${scope} [data-testid="premium-hero-stage"] { grid-column:2; grid-row:1 / span 5; }
    @media (max-width:1119px) {
      ${scope} [data-testid="premium-hero-composition"] { grid-template-columns:minmax(0,1fr); }
      ${scope} [data-testid="premium-hero-stage"] { grid-column:1; grid-row:6; }
    }
    @media (max-width:639px) {
      ${scope} [data-testid="premium-hero-stage"] { grid-row:3; }
      ${scope} [data-testid="premium-hero-body"] { grid-row:4; }
      ${scope} [data-testid="premium-hero-actions"] { grid-row:5; }
      ${scope} [data-testid="premium-hero-note"] { grid-row:6; }
    }
    @media (max-width:1439px) {
      ${scope} #fs-header-navigation, ${scope} #fs-header-desktop { display:none !important; }
      ${scope} #fs-header-compact { display:flex !important; }
    }
    @media (min-width:1440px) { ${scope} #fs-header-compact { display:none !important; } }
    @media (max-width:1119px) {
      ${scope} [data-testid="premium-hero-composition"], ${scope} [data-testid="marketing-theater"], ${scope} [data-testid="premium-phone-scene"], ${scope} [data-testid="premium-scene-split"] { flex-direction:column !important; align-items:stretch !important; }
      ${scope} [data-testid="premium-hero-composition"] > div, ${scope} [data-testid="marketing-theater"] > div, ${scope} [data-testid="premium-phone-scene"] > div, ${scope} [data-testid="premium-scene-split"] > div { flex-basis:auto !important; width:100% !important; flex-shrink:0 !important; }
    }
    @media (max-width:639px) {
      ${scope} :has(> [data-testid="premium-hero-rebuilt"]) { padding-left:14px !important; padding-right:14px !important; padding-top:42px !important; padding-bottom:42px !important; }
      ${scope} [data-testid="premium-hero-composition"] { gap:24px !important; }

      ${scope} [data-testid="premium-hero-eyebrow"] { order:0; }
      ${scope} [data-testid="premium-hero-title"] { order:1; }
      ${scope} [data-testid="premium-hero-stage"] { order:2; flex-grow:0 !important; }
      ${scope} [data-testid="premium-hero-body"] { order:3; font-size:18px !important; line-height:29px !important; }
      ${scope} [data-testid="premium-hero-actions"] { order:4; }
      ${scope} [data-testid="premium-hero-note"] { order:5; }
      ${scope} [data-testid="premium-hero-actions"] > div { flex-direction:column !important; align-items:stretch !important; }
      ${scope} [data-testid="premium-hero-actions"] > div > * { width:100% !important; }
      ${scope} [data-testid="premium-hero-rebuilt"] h1 { font-size:58px !important; line-height:61px !important; letter-spacing:-3.2px !important; }
      ${scope}[data-page-kind="home"] h2 { font-size:44px !important; line-height:49px !important; letter-spacing:-2px !important; }
      ${scope} [data-testid="premium-hero-stage"] { height:350px !important; }
      ${scope} [data-testid="premium-editorial-card"] { width:calc(100vw - 48px) !important; }
      ${scope} [data-testid="premium-pricing-row"] { flex-direction:column !important; }
      ${scope} [data-testid="premium-pricing-row"] > div { flex-basis:auto !important; }
      ${scope} [data-testid="flowagent-composer"] { left:12px !important; right:12px !important; width:auto !important; }
      ${scope} [data-testid="premium-hero-float-a"], ${scope} [data-testid="premium-hero-float-b"] { display:none !important; }
      ${scope} [data-testid="premium-hero-mobile-tag-a"], ${scope} [data-testid="premium-hero-mobile-tag-b"] { display:flex !important; }
      ${scope} [data-testid="premium-dash-main"] { padding:14px !important; }
      ${scope} [data-testid="premium-activity-tabs"] { flex-wrap:wrap; max-width:100%; }
      ${scope} div:has(> [data-testid="marketing-theater"]) { background:radial-gradient(ellipse at 90% 20%,${hexToRgba(p.signals.champagne,.09)},transparent 70%),${p.navy} !important; }
    ${scope} [data-testid="premium-editorial-section"] { padding-left:22px !important; padding-right:22px !important; }
      ${scope} #fs-header-row { gap:8px; padding-left:16px; padding-right:16px; }
      ${scope} #fs-header-row > a { width:clamp(100px,32vw,134px); }
      ${scope} #fs-header-row > a > div { width:100% !important; }
      ${scope} #fs-header-row img { width:100% !important; }
      ${scope} #fs-header-compact { gap:6px; }
      ${scope} [data-testid="ask-flowagent-nav"] { padding-left:9px !important; padding-right:9px !important; }
      ${scope} #fs-header-compact > button[aria-label^="Theme:"] { display:none; }
    }
    /* New-build UI rule: matte information, smoked navigation, selective glass/gloss.
       Accent colors identify signals and capabilities; blue/violet own brand actions. */
    ${scope}, [data-testid="premium-mobile-menu"], [data-testid="flowagent-preview-overlay"] {
      --fs-matte:${p.materials.matte}; --fs-raised:${p.materials.raised}; --fs-smoke:${p.materials.smoke};
      --fs-glass:${p.materials.glass}; --fs-edge:${p.materials.edge}; --fs-accent:${p.signalInk.electric};
      --fs-soft-shadow:0 12px 32px ${p.shadow};
    }
    ${scope} header { background:${p.materials.smoke} !important; border-bottom:1px solid var(--fs-edge); box-shadow:0 5px 25px ${p.shadow}; }
    ${scope} header:has([data-testid="public-mega-panel"]) { backdrop-filter:none !important; }
    ${scope} :is([data-testid="premium-hero-float-a"],[data-testid="premium-hero-float-b"],[data-testid="premium-hero-mobile-tag-a"],[data-testid="premium-hero-mobile-tag-b"]) {
      background:linear-gradient(140deg,${hexToRgba('#FFFFFF',t.ground==='dark'?.07:.5)},transparent 55%),var(--fs-glass) !important;
      border:1px solid ${hexToRgba(p.signals.champagne,.25)} !important; box-shadow:inset 0 1px ${hexToRgba('#FFFFFF',.16)},var(--fs-soft-shadow); backdrop-filter:blur(14px);
    }
    ${scope} [data-testid="premium-hero-rebuilt"] { background:radial-gradient(ellipse 50% 45% at 86% 45%,${hexToRgba(p.signals.lavender,.08)},transparent 85%); }
    ${scope} [data-testid="premium-gradient-frame"] { background:linear-gradient(120deg,${p.navy},${hexToRgba(p.violet,.45)}) !important; box-shadow:0 25px 65px ${p.shadow}; }
    ${scope} :is([data-testid="premium-channel-preview"],[data-testid="premium-demo-result"],[data-testid="public-pricing-plan"]) { background:var(--fs-matte) !important; border:1px solid var(--fs-edge) !important; box-shadow:0 12px 32px ${p.shadow}; backdrop-filter:none; }
    ${scope} [data-testid="public-pricing-plan"] { border-top:3px solid ${p.signals.champagne} !important; }
    ${scope} [data-testid="public-pricing-plan"]:nth-child(2) { border-top-color:${p.blue} !important; }
    ${scope} [data-testid="public-pricing-plan"]:nth-child(3) { border-top-color:${p.signals.turquoise} !important; }
    ${scope} :is([data-testid="flowagent-composer-frame"],[data-testid="flowagent-composer-panel"]) { background:var(--fs-smoke) !important; backdrop-filter:blur(14px); box-shadow:0 12px 40px ${p.shadow}; border:1px solid var(--fs-edge); }
    ${scope} [data-testid="premium-editorial-section"] { background-image:radial-gradient(ellipse at 100% 30%,${hexToRgba(p.signals.coral,.05)},transparent 65%); }
    ${scope} [data-testid="public-mega-panel"] { background:var(--fs-smoke) !important; border:1px solid var(--fs-edge); border-radius:24px; padding:24px; backdrop-filter:blur(24px); box-shadow:0 25px 65px ${p.shadow}; }
    ${scope} [data-testid="premium-menu-heading"] { gap:6px; padding:0 4px 22px; }
    ${scope} [data-testid="premium-menu-layout"] { display:grid; grid-template-columns:minmax(0,1fr) 240px; gap:22px; }
    ${scope} [data-testid="premium-menu-groups"] { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; }
    ${scope} [data-testid="premium-menu-group"] { gap:9px; --fs-accent:${p.signalInk.coral}; }
    ${scope} [data-testid="premium-menu-group"]:nth-child(2) { --fs-accent:${p.signalInk.turquoise}; }
    ${scope} [data-testid="premium-menu-group"]:nth-child(3) { --fs-accent:${p.signalInk.champagne}; }
    ${scope} [data-testid="premium-menu-group"] > div:first-child { padding:0 8px; min-height:32px; }
    ${scope} [data-testid="premium-capability-link"] { display:flex; align-items:flex-start; gap:11px; padding:13px 10px; border:1px solid transparent; border-radius:12px; background:transparent; transition:background .2s,transform .2s; }
    ${scope} [data-testid="premium-capability-link"]:hover { background:${p.soft}; transform:translateY(-2px); }
    ${scope} [data-testid="premium-menu-icon"], [data-testid="premium-mobile-menu"] [data-testid="premium-menu-icon"] { width:38px; height:38px; flex-shrink:0; align-items:center; justify-content:center; border-radius:11px; background:var(--fs-raised); border:1px solid var(--fs-edge); }
    ${scope} [data-testid="premium-menu-icon"] > * { color:var(--fs-accent) !important; }
    ${scope} [data-testid="premium-menu-feature"] { display:flex; flex-direction:column; gap:16px; padding:22px; border-radius:20px; background:radial-gradient(ellipse at 70% 0%,${hexToRgba(p.signals.lavender,.16)},transparent 65%),var(--fs-matte); border:1px solid var(--fs-edge); transition:box-shadow .3s; }
    ${scope} [data-testid="premium-menu-feature"]:hover { box-shadow:0 12px 28px ${p.shadow}; }
    ${scope} [data-testid="premium-menu-orbit"] { width:90px; height:90px; align-items:center; justify-content:center; align-self:center; border-radius:50%; border:1px solid ${hexToRgba(p.signals.champagne,.45)}; background:radial-gradient(circle at 30% 20%,${hexToRgba('#FFFFFF',.3)},transparent 55%),${hexToRgba(p.signals.lavender,.13)}; box-shadow:inset -8px -8px 22px ${hexToRgba(p.violet,.16)}; }
    ${scope} [data-testid="premium-dashboard"] { max-width:1360px !important; border-radius:24px; background:var(--fs-smoke) !important; box-shadow:0 30px 85px ${p.shadow}; backdrop-filter:none; }
    ${scope} [data-testid="os-toolbar"] { display:flex; flex-direction:row; align-items:center; justify-content:space-between; gap:15px; padding:12px 18px; border-bottom:1px solid var(--fs-edge); background:var(--fs-raised); }
    ${scope} [data-testid="os-toolbar-controls"] { flex-direction:row; align-items:center; gap:18px; }
    ${scope} [data-testid="os-demo-status"] { flex-direction:row; align-items:center; gap:7px; padding:6px 9px; border:1px solid var(--fs-edge); border-radius:8px; }
    ${scope} [data-testid="os-workspace"] { flex-direction:row; background:radial-gradient(ellipse at 5% 15%,${hexToRgba(p.signals.lavender,.055)},transparent 65%),radial-gradient(ellipse at 90% 70%,${hexToRgba(p.signals.turquoise,.035)},transparent 55%),${p.canvas}; }
    ${scope} [data-testid="premium-sidebar"] { width:176px; flex-shrink:0; padding:18px 12px; gap:10px; background:${hexToRgba(t.surfaceRaised,.6)}; border-right:1px solid var(--fs-edge); }
    ${scope} [data-testid="os-sidebar-agent"] { gap:9px; border:1px solid var(--fs-edge); border-radius:14px; padding:14px; background:radial-gradient(ellipse at 0% 0%,${hexToRgba(p.signals.lavender,.1)},transparent 70%); }
    ${scope} [data-testid="os-heading"] { flex-direction:row; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap; }
    ${scope} [data-testid="os-period-selector"] { flex-direction:row; align-items:center; gap:8px; border:1px solid var(--fs-edge); border-radius:8px; padding:7px 10px; min-height:36px; background:var(--fs-matte); }
    ${scope} [data-testid="premium-metrics"] { display:grid !important; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; }
    ${scope} [data-testid="premium-metric"] { background:var(--fs-matte) !important; box-shadow:none !important; backdrop-filter:none; padding:14px !important; border-radius:14px !important; overflow:hidden; }
    ${scope} [data-testid="os-primary-grid"] { display:grid; grid-template-columns:minmax(0,1.3fr) minmax(0,1fr); gap:12px; }
    ${scope} [data-testid="os-secondary-grid"] { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; }
    ${scope} [data-testid="os-flow-panel"] { background:radial-gradient(ellipse at 0% 90%,${hexToRgba(p.signals.lavender,.055)},transparent 70%),var(--fs-matte) !important; }
    ${scope} [data-testid="os-approval-selector"] { flex-direction:row; align-items:center; gap:10px; min-height:48px; padding:9px; border:1px solid var(--fs-edge); border-radius:10px; background:var(--fs-raised); }
    ${scope} [data-testid="premium-agent-insight"] { flex-direction:row; align-items:center; gap:13px; padding:14px 16px; border-radius:14px; border:1px solid var(--fs-edge); border-left:3px solid ${p.signals.lavender}; background:var(--fs-matte) !important; box-shadow:none; backdrop-filter:none; }
    ${scope} [data-testid="os-insight-icon"] { width:40px; height:40px; border-radius:13px; align-items:center; justify-content:center; background:${hexToRgba(p.signals.lavender,.1)}; }
    ${scope} [data-testid="os-mini-workflow"] { flex-direction:row; gap:10px; }
    ${scope} #os-charts-active [data-testid="os-sparkline"] { stroke-dasharray:150; animation:os-spark-draw 1.2s ease both; }
    ${scope} #os-charts-active [data-testid="os-sankey-stream"] { stroke-dasharray:700; animation:os-stream-draw 1.8s ease both; }
    ${scope} #os-charts-active [data-testid="os-sankey-stream"]:nth-child(3n) { stroke-dasharray:14 8; animation:os-flow 18s linear infinite; }
    ${scope} #os-charts-active [data-testid="os-gradient-bar"] { transform-origin:bottom; animation:os-bar-rise 1s ease both; transition:height .45s; }
    ${scope} [data-testid="premium-doughnut"] { transform:rotateX(22deg); filter:drop-shadow(0 9px 5px ${p.shadow}); }
    [data-testid="premium-mobile-menu"] { background:radial-gradient(ellipse at 5% 0%,${hexToRgba(p.signals.turquoise,.055)},transparent 70%),var(--fs-smoke) !important; backdrop-filter:blur(20px); animation:fs-menu-in .3s ease both; }
    [data-testid="premium-mobile-menu"] #fs-nav-top { min-height:84px; margin:0 16px; padding-left:6px; padding-right:6px; border-color:var(--fs-edge); }
    [data-testid="premium-mobile-menu"] #fs-nav-top button { border-radius:50%; border:1px solid var(--fs-edge); margin-left:6px; }
    [data-testid="premium-mobile-menu"] #fs-nav-scroll { padding:18px; }
    [data-testid="premium-mobile-menu"] [data-testid="premium-mobile-group"] { margin-bottom:8px; border:1px solid var(--fs-edge); border-radius:14px; overflow:hidden; background:var(--fs-matte); box-shadow:none; }
    [data-testid="premium-mobile-menu"] [data-testid="premium-mobile-group"] > :is(a,button) { min-height:64px; padding:16px 18px; }
    [data-testid="premium-mobile-menu"] [data-testid="premium-mobile-group"] > :is(a,button) > div { font-size:20px; letter-spacing:-.4px; }
    [data-testid="premium-mobile-menu"] [data-testid="premium-mobile-group"]:nth-of-type(2n) > :is(a,button) > div:first-child { color:${p.signalInk.turquoise} !important; }
    [data-testid="premium-mobile-menu"] [data-testid="premium-mobile-group"]:nth-of-type(3n) > :is(a,button) > div:first-child { color:${p.signalInk.coral} !important; }
    [data-testid="premium-mobile-menu"] [data-testid="premium-mobile-agent"] { flex-direction:row; align-items:center; gap:14px; border:1px solid var(--fs-edge); border-radius:20px; padding:22px 18px; margin-bottom:20px; background:radial-gradient(ellipse at 0% 0%,${hexToRgba(p.signals.lavender,.14)},transparent 80%),var(--fs-matte); }
    [data-testid="premium-mobile-menu"] #fs-nav-actions { border-color:var(--fs-edge); background:var(--fs-smoke); padding:18px; gap:12px; }
    [data-testid="premium-mobile-menu"][data-closing="true"] { animation:fs-menu-out .18s ease both; }
    [data-testid="premium-mobile-menu"] [data-testid="public-primary-button"] > div { background:linear-gradient(115deg,${p.blue},${p.violet}) !important; }
    [data-testid="premium-mobile-menu"] [data-testid="public-primary-button"] > div > * { color:#FFFFFF !important; }
    @keyframes fs-menu-out { to { opacity:0; transform:translateY(12px); } }
    ${scope} [data-testid="premium-radial-gauge"] circle { transition:stroke-dasharray .5s ease; }
    @keyframes os-spark-draw { from { stroke-dashoffset:150; } to { stroke-dashoffset:0; } }
    @keyframes os-stream-draw { from { stroke-dashoffset:700; } to { stroke-dashoffset:0; } }
    @keyframes os-flow { to { stroke-dashoffset:-220; } }
    @keyframes os-bar-rise { from { transform:scaleY(.15); } to { transform:scaleY(1); } }
    @media (max-width:1100px) { ${scope} [data-testid="premium-sidebar"] { display:none; } ${scope} [data-testid="os-secondary-grid"] { grid-template-columns:minmax(0,1fr) minmax(0,1fr); } ${scope} [data-testid="os-readiness-panel"] { grid-column:1 / -1; } }
    @media (max-width:767px) { ${scope} [data-testid="os-primary-grid"], ${scope} [data-testid="os-secondary-grid"] { grid-template-columns:minmax(0,1fr); } ${scope} [data-testid="premium-metrics"] { grid-template-columns:minmax(0,1fr); } ${scope} [data-testid="os-toolbar"] { align-items:flex-start; flex-direction:column; gap:8px; } ${scope} [data-testid="os-toolbar-controls"] { flex-wrap:wrap; gap:8px; } ${scope} [data-testid="os-mini-workflow"] { display:none; } ${scope} [data-testid="premium-dash-main"] { padding:12px !important; } }
    @media (prefers-reduced-motion:reduce) { [data-testid="premium-mobile-menu"], [data-testid="premium-mobile-menu"] * { animation:none !important; transition:none !important; } }

    /* Approved orbital mockup: preserve hue/depth; specular overlays use 0.7 strength. */
    ${scope} [data-testid="premium-dashboard"] { max-width:1480px !important; position:relative; background:${t.ground==='dark'?'#10132B':t.surface} !important; border-color:${hexToRgba(p.signals.lavender,.2)} !important; box-shadow:0 26px 75px ${p.shadow}; }
    ${scope} [data-testid="os-workspace"] { background:transparent !important; }
    ${scope} [data-testid="premium-sidebar"] { width:210px; background:${hexToRgba(t.surfaceRaised,.58)}; padding:18px 14px; }
    ${scope} [data-testid="os-toolbar"] { background:${hexToRgba(t.surfaceRaised,.68)}; padding:12px 18px; border-bottom-color:${hexToRgba(p.signals.lavender,.15)}; }
    ${scope} [data-testid="os-heading"] { gap:12px; }
    ${scope} [data-testid="premium-metric"] { box-shadow:inset 0 1px ${hexToRgba('#FFFFFF',.07)},0 8px 20px ${p.shadow} !important; border:1px solid ${hexToRgba(p.signals.amber,.25)} !important; background:linear-gradient(125deg,${hexToRgba(p.signals.amber,t.ground==='dark'?.24:.13)},${hexToRgba(t.surface,.95)}) !important; border-radius:17px !important; padding:16px !important; }
    ${scope} [data-testid="premium-metric"]:nth-child(2) { border-color:${hexToRgba(p.signals.turquoise,.25)} !important; background:linear-gradient(125deg,${hexToRgba(p.signals.turquoise,t.ground==='dark'?.22:.13)},${hexToRgba(t.surface,.95)}) !important; }
    ${scope} [data-testid="premium-metric"]:nth-child(3) { border-color:${hexToRgba(p.signals.lavender,.25)} !important; background:linear-gradient(125deg,${hexToRgba(p.signals.lavender,t.ground==='dark'?.25:.14)},${hexToRgba(t.surface,.95)}) !important; }
    ${scope} [data-testid="os-primary-grid"] { grid-template-columns:minmax(0,1.65fr) minmax(0,1fr); }
    ${scope} [data-testid="os-secondary-grid"] { grid-template-columns:minmax(0,1fr) minmax(0,1.12fr) minmax(0,1.12fr); }
    ${scope} :is([data-testid="os-flow-panel"],[data-testid="os-bars-panel"],[data-testid="os-mix-panel"],[data-testid="os-connections-panel"],[data-testid="os-readiness-panel"]) { border-color:${hexToRgba(p.signals.lavender,.2)} !important; border-radius:18px !important; box-shadow:inset 0 1px ${hexToRgba('#FFFFFF',.05)},0 8px 20px ${p.shadow}; }
    ${scope} [data-testid="os-flow-panel"] { background:radial-gradient(ellipse at 30% 80%,${hexToRgba(p.signals.lavender,.13)},transparent 75%),${hexToRgba(t.surface,.86)} !important; }
    ${scope} [data-testid="os-bars-panel"] { background:radial-gradient(ellipse at 85% 10%,${hexToRgba(p.signals.coral,.1)},transparent 75%),${hexToRgba(t.surface,.9)} !important; }
    ${scope} [data-testid="os-mix-panel"] { background:radial-gradient(ellipse at 30% 100%,${hexToRgba(p.signals.champagne,.13)},transparent 80%),${hexToRgba(t.surface,.9)} !important; }
    ${scope} [data-testid="os-connections-panel"] { background:linear-gradient(145deg,${hexToRgba(p.signals.electric,.065)},transparent 65%),${hexToRgba(t.surface,.92)} !important; }
    ${scope} [data-testid="os-readiness-panel"] { background:radial-gradient(ellipse at 70% 70%,${hexToRgba(p.signals.lavender,.13)},transparent 80%),${hexToRgba(t.surface,.9)} !important; }
    ${scope} [data-testid="os-sidebar-agent"] { border:0; padding:0; background:none; gap:8px; }
    ${scope} [data-testid="premium-agent-insight"] { position:relative; padding:8px 22px; gap:20px; overflow:hidden; border:1px solid ${hexToRgba(p.signals.lavender,.3)}; border-radius:22px; background:radial-gradient(ellipse at 100% 0%,${hexToRgba(p.violet,.2)},transparent 70%),${t.ground==='dark'?p.navy:t.surface} !important; box-shadow:inset 0 1px ${hexToRgba('#FFFFFF',.07)},0 12px 30px ${p.shadow}; }
    ${scope} [data-testid="premium-agent-insight"] > :not([data-testid="os-banner-waves"]) { z-index:1; }
    ${scope} [data-testid="premium-agent-insight"] [data-testid="public-primary-button"] { align-self:center; }
    ${scope} [data-testid="premium-agent-insight"] [data-testid="public-primary-button"]::after { opacity:.7; }
    ${scope} :is([data-testid="os-period-selector"],[data-testid="os-approval-selector"]) { border-radius:16px; box-shadow:0 3px 10px ${p.shadow}; }
    ${scope} [data-testid="premium-radial-gauge"] { filter:drop-shadow(0 3px 5px ${p.shadow}); }
    ${scope} [data-testid="os-sankey-stream"] { stroke-dasharray:none !important; animation:none !important; }
    ${scope} #os-charts-active [data-testid="os-ribbon-highlight"] { stroke-dasharray:20 140; animation:os-ribbon-trace 14s linear infinite; }
    ${scope} #os-charts-active [data-testid="os-atmosphere-wave"] { animation:os-wave-breathe 16s ease-in-out infinite alternate; transform-origin:center; }
    @keyframes os-ribbon-trace { to { stroke-dashoffset:-160; } }
    @keyframes os-orbital-float { 0%,100% { transform:translateY(0) rotate(-1deg); } 50% { transform:translateY(-5px) rotate(1deg); } }
    @keyframes os-wave-breathe { from { opacity:.55; transform:translateX(-10px); } to { opacity:1; transform:translateX(12px); } }
    @media (max-width:1100px) { ${scope} [data-testid="os-secondary-grid"] { grid-template-columns:minmax(0,1fr) minmax(0,1fr); } ${scope} [data-testid="os-readiness-panel"] { grid-column:1 / -1; } }
    @media (max-width:767px) { ${scope} [data-testid="os-primary-grid"], ${scope} [data-testid="os-secondary-grid"] { grid-template-columns:minmax(0,1fr); } ${scope} [data-testid="premium-agent-insight"] { flex-direction:column; align-items:center; padding:18px; gap:8px; } ${scope} [data-testid="os-banner-copy"] > div { text-align:center; } ${scope} [data-testid="os-banner-title"] { font-size:27px !important; line-height:33px !important; } }

    /* One colored-glass material: transmitted ground, embedded pigment, broad studio light and edge refraction. */
    ${scope}, [data-testid="premium-mobile-menu"], [data-testid="flowagent-preview-overlay"] { --satin-rgb:${p.controlGlass.blue}; --satin-ink:${t.text}; --glass-ground:${hexToRgba(t.surface,.58)}; --satin-shadow:${p.shadow}; }
    ${Object.entries(p.controlGlass).map(([tone,rgb])=>`:is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-tone="${tone}"]{--satin-rgb:${rgb};}`).join('\n')}
    :is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-tone="electric"] { --satin-rgb:${p.controlGlass.blue}; }
    :is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-material="satin"] {
      --glass-absorption:.22; --glass-scatter:.26;
      --glass-body:radial-gradient(ellipse at 20% -65%,${hexToRgba(p.buttonInk,.24)},transparent 72%),radial-gradient(ellipse at 105% 130%,rgba(var(--satin-rgb),var(--glass-scatter)),transparent 64%),radial-gradient(ellipse at -20% 70%,rgba(var(--satin-rgb),.13),transparent 62%),linear-gradient(155deg,rgba(var(--satin-rgb),var(--glass-absorption)),var(--glass-ground) 58%,rgba(var(--satin-rgb),.08));
      position:relative; isolation:isolate; overflow:hidden; border:1px solid rgba(var(--satin-rgb),.38) !important;
      border-radius:14px !important; color:var(--satin-ink) !important; background:var(--glass-body) !important;
      backdrop-filter:blur(9px) saturate(1.18); -webkit-backdrop-filter:blur(9px) saturate(1.18);
      box-shadow:inset 0 1px 0 ${hexToRgba(p.buttonInk,.14)},0 4px 12px ${hexToRgba(t.shadowColor,.12)} !important;
      transition:transform .2s ease,border-color .25s,box-shadow .25s,background-position .5s; background-size:130% 150%,150% 170%,100% 100%,100% 100% !important;
    }
    :is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-material="satin"]::before {
      content:''; position:absolute; pointer-events:none; inset:0; border-radius:inherit; border:0; z-index:1;
      background:radial-gradient(ellipse at 15% -90%,${hexToRgba(p.buttonInk,.18)},transparent 70%); transition:opacity .3s; opacity:.7;
    }
    :is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-material="satin"]::after { content:''; position:absolute; pointer-events:none; left:8%; right:-12%; bottom:-115%; height:170%; top:auto; border-radius:50%; background:radial-gradient(ellipse,rgba(var(--satin-rgb),.12),transparent 68%); z-index:1; transform:rotate(-12deg) !important; }
    :is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-material="satin"]:is([aria-pressed="true"],[aria-expanded="true"],[aria-current="page"],[aria-selected="true"]) { --glass-absorption:.38; --glass-scatter:.4; border-color:rgba(var(--satin-rgb),.62) !important; }
    :is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-material="satin"]:is([data-variant="primary"],[data-variant="agent"]) { --satin-ink:${p.buttonInk}; --glass-ground:${hexToRgba(p.navy,.82)}; --glass-absorption:.66; --glass-scatter:.6; border-color:rgba(var(--satin-rgb),.62) !important; }
    :is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-material="satin"][data-variant="agent"] { --satin-rgb:${p.controlGlass.violet}; }
    :is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-material="satin"][data-variant="primary"] > div, :is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-material="satin"][data-variant="secondary"] > div { background:transparent !important; }
    :is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-material="satin"] [dir="auto"]:not([aria-hidden="true"]) { color:var(--satin-ink) !important; }
    :is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-material="satin"][data-variant="node"] { border-radius:30px !important; min-height:44px !important; padding:0 7px; }
    :is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-material="satin"][data-variant="chip"] { border-radius:22px !important; }
    :is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-material="satin"]:hover:not([aria-disabled="true"]) { transform:translateY(-2px); border-color:rgba(var(--satin-rgb),.7) !important; background-position:8% 0,100% 65%,0 0,0 0 !important; box-shadow:inset 0 1px ${hexToRgba(p.buttonInk,.18)},0 7px 18px ${hexToRgba(t.shadowColor,.15)} !important; }
    :is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-material="satin"]:active:not([aria-disabled="true"]) { transform:translateY(1px) scale(.985); box-shadow:0 1px 4px ${hexToRgba(t.shadowColor,.1)} !important; }
    :is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-material="satin"]:focus-visible { outline:2px solid ${p.signalInk.champagne}; outline-offset:3px; }
    :is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-material="satin"][aria-disabled="true"] { opacity:.55; box-shadow:none !important; pointer-events:none; }
    ${scope} [data-testid="premium-agent-insight"] [data-testid="public-primary-button"] { align-self:center !important; }

    :is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-material="satin"][data-shape="circle"] { border-radius:50% !important; }
    :is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-material="satin"][data-shape="pill"] { border-radius:999px !important; }
    @keyframes os-artwork-wave { from { transform:translateX(-10px) scale(1.02); } to { transform:translateX(10px) scale(1.05); } }
    :is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-material="satin"][data-shape="panel"] { border-radius:24px !important; }
    ${scope} [data-testid="os-sankey-stream"] { transition:opacity .45s ease,stroke-width .45s ease; filter:drop-shadow(0 3px 2px ${p.shadow}); }
    :is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-material="satin"][aria-busy="true"]::after { animation:satin-pending 1.4s ease-in-out infinite alternate; }
    @keyframes satin-pending { from { opacity:.3; } to { opacity:.85; } }

    /* Proportion is part of the material authority; selected states carry the stronger light. */
    :is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-material="satin"][data-variant="navigation"]:not([aria-pressed="true"]):not([aria-expanded="true"]):not([aria-current="page"]) { --glass-absorption:.08;--glass-scatter:.12;background:var(--glass-body) !important; border-color:rgba(var(--satin-rgb),.19) !important; box-shadow:inset 0 1px ${hexToRgba('#FFFFFF',.065)},0 3px 8px var(--satin-shadow) !important; }
    [data-testid="premium-mobile-menu"] [data-testid="premium-mobile-agent"][data-material="satin"] { height:82px !important; min-height:82px !important; max-height:82px !important; border-radius:14px !important; padding:12px 14px !important; gap:10px !important; margin-bottom:14px !important; background:var(--glass-body) !important; box-shadow:inset 0 1px ${hexToRgba('#FFFFFF',.08)},0 5px 12px ${p.shadow} !important; }
    [data-testid="premium-mobile-menu"] [data-testid="premium-mobile-agent"] [data-testid="premium-menu-icon"] { width:32px; height:32px; border-radius:10px; }
    [data-testid="premium-mobile-menu"] [data-testid="premium-mobile-group"] { border:0; background:none; overflow:visible; margin-bottom:8px; }
    [data-testid="premium-mobile-menu"] [data-testid="premium-mobile-group"] > :is(a,button) { min-height:56px !important; padding:13px 16px !important; }
    [data-testid="premium-mobile-menu"] [data-testid="premium-mobile-group"] > :is(a,button) > div { font-size:17px !important; line-height:22px !important; }
    [data-testid="premium-mobile-menu"] [data-testid="premium-mobile-group"] > div { margin-top:6px; border:1px solid var(--fs-edge); border-radius:14px; background:${hexToRgba(t.surface,.9)}; animation:fs-menu-in .18s ease both; }
    ${scope} #os-charts-active [data-testid="os-ribbon-highlight"]:nth-of-type(3n) { animation-delay:-4s; }

    /* Contemporary control hierarchy: one edge, no inset outline or bevel lip. */
    :is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-material="satin"][data-variant="navigation"]:not([aria-pressed="true"]):not([aria-expanded="true"]):not([aria-current="page"]) { --glass-absorption:.08;--glass-scatter:.12;background:var(--glass-body) !important; border-color:transparent !important; box-shadow:none !important; }
    :is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-material="satin"][data-variant="navigation"]:not([aria-pressed="true"]):not([aria-expanded="true"]):not([aria-current="page"])::before,
    :is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-material="satin"][data-variant="navigation"]:not([aria-pressed="true"]):not([aria-expanded="true"]):not([aria-current="page"])::after { content:none; }
    :is(${scope},[data-testid="premium-mobile-menu"],[data-testid="flowagent-preview-overlay"]) [data-material="satin"][data-variant="navigation"]:hover { --glass-absorption:.28;--glass-scatter:.32;background:var(--glass-body) !important; transform:translateY(-1px); }
    [data-testid="premium-mobile-menu"] #fs-nav-scroll { flex-grow:0 !important; flex-basis:auto !important; max-height:calc(100dvh - 200px); }
    [data-testid="premium-mobile-menu"] #fs-nav-actions { flex-direction:row; gap:10px; padding-top:16px; background:transparent; border-top-color:${hexToRgba(t.text,.08)}; }
    [data-testid="premium-mobile-menu"] #fs-nav-actions > * { flex:1 1 0; min-width:0; width:0 !important; min-height:48px !important; border-radius:14px !important; padding-left:12px !important; padding-right:12px !important; }
    [data-testid="premium-mobile-menu"] [data-testid="premium-mobile-group"] > div { margin:0; border:0; background:none; animation:none; }
    [data-testid="premium-mobile-menu"] #fs-nav-actions > * div { font-size:14px !important; line-height:20px !important; white-space:nowrap !important; }
    [data-testid="premium-mobile-menu"] #fs-nav-actions [data-testid="public-primary-button"] > div { padding:0 8px !important; min-height:48px !important; width:100%; }
    [data-testid="premium-mobile-menu"] .fs-mobile-accordion { display:grid; grid-template-rows:0fr; opacity:0; transition:grid-template-rows .3s cubic-bezier(.2,.7,.2,1),opacity .2s ease; }
    [data-testid="premium-mobile-menu"] .fs-mobile-accordion[data-open="true"] { grid-template-rows:1fr; opacity:1; }
    [data-testid="premium-mobile-menu"] .fs-mobile-accordion > div { min-height:0; overflow:hidden; }
    ${scope} [data-testid="os-toolbar-controls"] { gap:12px; }
    ${scope} [data-testid="os-toolbar-controls"] > :first-child { border:1px solid ${hexToRgba(t.text,.1)}; border-radius:10px; padding:0 10px; min-height:36px; background:${hexToRgba(t.surface,.45)}; }
    ${scope} [data-testid="os-demo-status"] { min-height:36px; border:0; padding:0 4px; }
    ${scope} [data-testid="os-sidebar-agent"] { margin-top:24px; padding-top:0; }
    ${scope} [data-testid="premium-sidebar"] { justify-content:flex-start; }
    ${scope} [data-testid="premium-agent-insight"] { gap:16px; background:radial-gradient(ellipse at 18% 55%,${hexToRgba(p.signals.electric,.16)},transparent 50%),linear-gradient(110deg,${hexToRgba(t.ground==='dark'?p.navy:t.surface,.95)},${hexToRgba(t.surface,.94)}) !important; }
    ${scope} [data-testid="os-banner-copy"] { gap:6px !important; }
    @media (max-width:767px) { ${scope} [data-testid="os-toolbar-controls"] { width:100%; justify-content:space-between; } ${scope} [data-testid="os-demo-status"] { flex:1; justify-content:flex-end; } ${scope} [data-testid="premium-agent-insight"] { gap:6px; padding:18px 16px 22px; } }

    /* Layered Home product stories. All ambient motion starts in view and shares pause/reduced-motion authority. */
    ${scope} [data-story-active] { isolation:isolate; }
    ${scope} [data-story-active]::before { content:''; position:absolute; inset:8% -2% 12%; z-index:-1; pointer-events:none; background:radial-gradient(ellipse at 25% 45%,${hexToRgba(p.signals.turquoise,.12)},transparent 62%),radial-gradient(ellipse at 80% 70%,${hexToRgba(p.signals.lavender,.13)},transparent 65%); }
    ${scope} [data-story-active="true"] :is([data-testid="story-campaign-plan"],[data-testid="story-template-back"],[data-testid="story-call-workspace"]) { animation:story-layer-drift 12s ease-in-out infinite alternate; }
    ${scope} [data-story-active="true"] :is([data-testid="story-campaign-schedule"],[data-testid="story-call-followup"],[data-testid="story-call-transcript"],[data-testid="story-studio-review"]) { animation:story-support-drift 10s ease-in-out infinite alternate; }
    ${scope} [data-story-active="true"] [data-testid="story-prompt-typing"] { animation:story-type 10s steps(36,end) infinite; }
    ${scope} [data-story-active="true"] [data-testid="story-audio-bar"] { animation:story-audio 1.4s ease-in-out infinite alternate; transform-origin:center; }
    ${scope} [data-testid="story-audio-bar"]:nth-child(3n) { animation-delay:-.6s; animation-duration:1.1s; }
    ${scope} [data-testid="story-audio-bar"]:nth-child(4n) { animation-delay:-.9s; animation-duration:1.7s; }
    ${scope} [data-story-active="true"] [data-testid="story-orchestration-orb"] { animation:story-orbit 12s ease-in-out infinite; }
    ${scope} [data-story-active="true"] [data-testid="story-connection-path"] { stroke-dasharray:8 12; animation:story-path 3s linear infinite; }
    ${scope} [data-story-active="true"] [data-testid="story-studio-scan"] { animation:story-scan 8s ease-in-out infinite; }
    ${scope} [data-story-active="true"] [data-testid="story-call-indicator"] { animation:story-indicator 2.6s ease-in-out infinite; }
    ${scope} [data-story-paused="true"] *, ${scope} [data-story-paused="true"] *::before { animation-play-state:paused !important; }
    @keyframes story-layer-drift { from { translate:0 0; } to { translate:0 -6px; } }
    @keyframes story-support-drift { from { translate:0 0; } to { translate:3px -4px; } }
    @keyframes story-type { 0%,8% { clip-path:inset(0 100% 0 0); } 44%,88% { clip-path:inset(0 0 0 0); } 100% { clip-path:inset(0 100% 0 0); } }
    @keyframes story-audio { from { transform:scaleY(.45); } to { transform:scaleY(1); } }
    @keyframes story-orbit { 0%,100% { transform:translateY(0) rotate(-2deg); } 50% { transform:translateY(-7px) rotate(2deg); } }
    @keyframes story-path { to { stroke-dashoffset:-20; } }
    @keyframes story-scan { 0%,100% { left:4%; opacity:0; } 15%,85% { opacity:.6; } 50% { left:96%; } }
    @keyframes story-indicator { 0%,100% { opacity:.45; } 50% { opacity:1; } }
    @media (hover:hover) { ${scope} :is([data-testid="story-site-browser"],[data-testid="premium-channel-preview"]) { transition:translate .35s ease,box-shadow .35s ease; } ${scope} :is([data-testid="story-site-browser"],[data-testid="premium-channel-preview"]):hover { translate:0 -3px; } }

    /* Full handset scene: human footage lives inside the device, never an enclosing feature card. */
    ${scope} [data-testid="premium-phone-device"] { flex-shrink:0; border:1px solid ${hexToRgba(p.signals.champagne,.42)}; background:linear-gradient(110deg,${hexToRgba(p.signals.champagne,.5)},${p.navy} 12%,${p.navy} 90%,${hexToRgba(p.signals.lavender,.5)}) !important; box-shadow:14px 25px 65px ${p.shadow}; transform:perspective(1200px) rotateY(-7deg) rotateZ(-2deg); }
    ${scope} [data-story-active="true"] [data-testid="premium-phone-device"] { animation:phone-handset-float 12s ease-in-out infinite; }
    ${scope} [data-testid="phone-screen-light"] { background:linear-gradient(180deg,${hexToRgba(p.navy,.74)},transparent 24%,transparent 38%,${hexToRgba(p.navy,.82)} 66%,${hexToRgba(p.navy,.98)}); }
    ${scope} [data-testid="phone-light-field"] { background:radial-gradient(ellipse at 25% 40%,${hexToRgba(p.signals.electric,.16)},transparent 54%),radial-gradient(ellipse at 78% 60%,${hexToRgba(p.signals.lavender,.13)},transparent 55%); }
    ${scope} [data-story-active="true"] [data-testid="phone-light-field"] { animation:phone-light-drift 14s ease-in-out infinite alternate; }
    ${scope} [data-testid="phone-call-overlay"] [data-material="satin"] { --satin-ink:#FFFFFF; --glass-ground:${hexToRgba(p.navy,.62)}; background:var(--glass-body) !important; border-color:${hexToRgba('#FFFFFF',.22)} !important; backdrop-filter:blur(8px); }
    ${scope} [data-testid="phone-call-overlay"] [data-tone="coral"] { background:${hexToRgba(p.signals.coral,.8)} !important; border-color:${hexToRgba(p.signals.coral,.7)} !important; }
    ${scope} [data-testid="phone-call-overlay"] [data-variant="agent"] { background:linear-gradient(110deg,${p.blue},${p.violet}) !important; }
    ${scope} [data-testid="phone-summary-chip"] { animation:fs-menu-in .3s ease both; }
    ${scope} [data-story-active="true"] [data-testid="premium-phone-device"]:is(:hover,:focus-within,:active) { animation-play-state:paused; }
    @keyframes phone-handset-float { 0%,100% { transform:perspective(1200px) translateY(0) rotateY(-7deg) rotateZ(-2deg); } 50% { transform:perspective(1200px) translateY(-10px) rotateY(4deg) rotateZ(1deg); } }
    @keyframes phone-light-drift { from { opacity:.65; translate:-6px 0; } to { opacity:1; translate:6px -6px; } }
    @media (max-width:360px) { ${scope} [data-testid="premium-phone-device"] { width:280px !important; height:610px !important; } }

    ${scope} [data-testid="story-builder-content"] { transition:opacity .55s ease; }
    ${scope} [data-creative-film], ${scope} [data-testid="illustrative-film-poster"] { transition:opacity .45s ease; }
    ${scope} [data-scene-visible="false"] *, ${scope} [data-scene-visible="false"] *::before, ${scope} [data-scene-visible="false"] *::after { animation-play-state:paused !important; }
    /* Paint the critical text/image before decorative motion begins. */
    ${scope} [data-testid="premium-hero-stage"] [data-testid="premium-floating-art"] { animation-delay:3s; }
    @keyframes fs-menu-in { from { opacity: 0; translate: 0 -8px; } to { opacity: 1; translate: 0 0; } }
    @keyframes fs-orb-breathe { 0%,100% { transform: scale(1); } 50% { transform: scale(1.07); } }
    @keyframes fs-chart-draw { from { stroke-dashoffset: 700; } to { stroke-dashoffset: 0; } }
    /* Owner mockup: floating capsule + cinematic three-zone discovery panel. */
    ${scope} header { margin:14px clamp(12px,3.8vw,64px) 0; border:1px solid ${hexToRgba(p.signals.lavender,.32)} !important; border-radius:42px; background:radial-gradient(ellipse at 0% 0%,${hexToRgba(p.signals.lavender,.22)},transparent 45%),radial-gradient(ellipse at 100% 90%,${hexToRgba(p.violet,.23)},transparent 40%),${hexToRgba(p.navigationGround,.94)} !important; box-shadow:inset 0 1px ${hexToRgba(p.buttonInk,.1)},0 12px 35px ${p.shadow}; backdrop-filter:blur(20px); z-index:50; }
    ${scope} #fs-header-row { min-height:68px; padding:6px 20px; max-width:none; gap:16px; }
    ${scope}#premium-scrolled #fs-header-row { min-height:60px; }
    ${scope} header { --satin-ink:${p.buttonInk}; --glass-ground:${hexToRgba(p.navigationGround,.6)}; }
    ${scope} header :is(a,button) > div { color:${p.buttonInk} !important; }
    ${scope} #fs-header-navigation { position:static; }
    ${scope} #fs-header-navigation a[data-material="satin"] { border-radius:24px !important; min-height:40px; background:transparent !important; border-color:transparent !important; box-shadow:none !important; }
    ${scope} #fs-header-navigation a[data-material="satin"]:is(:hover,:focus-visible,[aria-expanded="true"],[aria-current="page"]) { border-color:${hexToRgba(p.signals.lavender,.65)} !important; background:var(--glass-body) !important; box-shadow:inset 0 1px ${hexToRgba(p.buttonInk,.18)},0 0 16px ${hexToRgba(p.violet,.2)} !important; }
    ${scope} #fs-header-desktop { gap:9px; }
    ${scope} #fs-header-desktop [data-testid="public-secondary-button"],${scope} header [aria-label^="Theme:"] { background:${hexToRgba(p.buttonInk,.045)} !important; border-color:${hexToRgba(p.signals.lavender,.22)} !important; }
    ${scope} header [data-testid="public-primary-button"] { border-radius:26px !important; }
    ${scope} header [data-testid="public-primary-button"] > div { min-height:44px; padding:0 18px !important; }
    ${scope} [data-testid="public-mega-panel"] { position:fixed !important; top:94px !important; left:50% !important; transform:translateX(-50%) !important; width:min(1180px,calc(100vw - 100px)) !important; max-width:none !important; padding:18px 18px 10px !important; border-radius:24px; background:radial-gradient(ellipse at 0% 100%,${hexToRgba(p.blue,.24)},transparent 38%),radial-gradient(ellipse at 100% 100%,${hexToRgba(p.violet,.22)},transparent 40%),${hexToRgba(p.navigationGround,.96)} !important; border-color:${hexToRgba(p.signals.lavender,.4)}; box-shadow:inset 0 1px ${hexToRgba(p.buttonInk,.12)},0 22px 60px ${hexToRgba(p.navy,.42)}; color:${p.buttonInk}; }
    ${scope} [data-testid="premium-menu-layout"] { display:grid; grid-template-columns:minmax(300px,.95fr) minmax(0,1.6fr) 200px; gap:18px; align-items:stretch; }
    ${scope} [data-testid="premium-menu-cinematic"] { flex-direction:row; align-items:center; gap:3px; position:relative; overflow:hidden; }
    ${scope} [data-testid="premium-menu-character"] { width:49%; height:280px; flex-shrink:0; align-self:flex-end; }
    ${scope} [data-testid="premium-menu-character"] img { object-fit:cover !important; object-position:30% 50%; mask-image:linear-gradient(black 85%,transparent); }
    ${scope} [data-testid="premium-menu-feature-copy"] { flex-grow:1; flex-shrink:1; min-width:0; gap:12px; z-index:1; }
    ${scope} [data-testid="premium-menu-feature-title"] { font-size:22px; line-height:28px; font-weight:700; letter-spacing:-.7px; color:${p.buttonInk}; }
    ${scope} [data-testid="premium-menu-feature-description"] { font-size:12px; line-height:19px; color:${hexToRgba(p.buttonInk,.78)}; }
    ${scope} [data-testid="premium-menu-feature-copy"] > div:first-child { font-size:11px; line-height:16px; color:${p.signals.lavender}; letter-spacing:1px; }
    ${scope} [data-testid="premium-menu-explore"] { display:flex; flex-direction:row; gap:8px; align-items:center; justify-content:center; min-height:44px; padding:0 12px; text-decoration:none; color:${p.buttonInk} !important; background:linear-gradient(110deg,${p.blue},${p.violet}) !important; font-size:12px; }
    ${scope} [data-testid="premium-menu-groups"] { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:10px; border-left:1px solid ${hexToRgba(p.buttonInk,.09)}; padding-left:16px; }
    ${scope} [data-testid="premium-menu-group"] { gap:3px; }
    ${scope} [data-testid="premium-menu-group"] > div:first-child { padding:0 3px; font-size:11px; min-height:32px; color:${p.signals.lavender}; line-height:16px; }
    ${scope} [data-testid="premium-capability-link"] { padding:9px 5px; gap:8px; min-height:64px; flex-direction:row; align-items:center; color:${p.buttonInk} !important; animation:fs-menu-item .32s ease both; }
    ${scope} [data-testid="premium-capability-link"]:nth-child(3) { animation-delay:.04s; }
    ${scope} [data-testid="premium-capability-link"]:nth-child(4) { animation-delay:.08s; }
    ${scope} [data-testid="premium-capability-link"]:hover { background:${hexToRgba(p.buttonInk,.06)}; }
    ${scope} [data-testid="premium-capability-link"] > div > div:first-child { font-size:13px; line-height:18px; color:${p.buttonInk}; }
    ${scope} [data-testid="premium-capability-description"] { font-size:11px; line-height:16px; color:${hexToRgba(p.buttonInk,.7)}; }
    ${scope} [data-testid="premium-menu-icon"] { width:33px; height:33px; background:linear-gradient(135deg,rgba(var(--satin-rgb),.38),${hexToRgba(p.navy,.4)}); border:1px solid rgba(var(--satin-rgb),.3); box-shadow:inset 0 1px ${hexToRgba(p.buttonInk,.1)}; color:rgb(var(--satin-rgb)); }
    ${scope} [data-testid="premium-menu-icon"] > * { color:rgb(var(--satin-rgb)) !important; }
    ${scope} [data-testid="premium-menu-preview"] { position:relative; display:flex; flex-direction:column; gap:7px; align-self:center; min-width:0; padding:10px 12px 16px; border:1px solid ${hexToRgba(p.blue,.35)}; border-radius:19px; background:radial-gradient(ellipse at 100% 100%,${hexToRgba(p.violet,.35)},transparent 70%),${hexToRgba(p.buttonInk,.025)}; box-shadow:inset 0 1px ${hexToRgba(p.buttonInk,.07)},0 7px 20px ${hexToRgba(p.navy,.25)}; }
    ${scope} [data-testid="premium-menu-preview"] picture { animation:menu-object-float 8s ease-in-out infinite; }
    ${scope} [data-testid="premium-menu-preview-title"] { font-size:13px; font-weight:600; color:${p.buttonInk}; padding-right:28px; }
    ${scope} [data-testid="premium-menu-play"] { position:absolute; right:10px; bottom:24px; width:32px; height:32px; border-radius:50%; align-items:center; justify-content:center; background:${hexToRgba(p.violet,.6)}; color:${p.buttonInk}; }
    ${scope} [data-testid="public-mega-panel"] a { color:${p.buttonInk} !important; }
    ${scope} [data-testid="public-mega-panel"] > div:last-child { border-top-color:${hexToRgba(p.buttonInk,.1)}; padding-top:8px; margin-top:8px; }
    ${scope} [data-testid="public-mega-panel"] > div:last-child :is(div,span) { color:${hexToRgba(p.buttonInk,.8)} !important; font-size:12px; }
    [data-testid="premium-mobile-menu"] [data-testid="premium-mobile-artwork"] { flex-direction:row; align-items:center; gap:12px; padding:4px 10px 10px; }
    @keyframes menu-object-float { 0%,100% { transform:translateY(0) rotate(-2deg); } 50% { transform:translateY(-5px) rotate(2deg); } }
    @keyframes fs-menu-item { from { opacity:0; translate:0 5px; } to { opacity:1; translate:0 0; } }
    /* Footer composition uses the existing link and subscription-request authorities. */
    ${scope} [data-testid="premium-site-footer"] { position:relative; width:100vw; max-width:none; align-self:center; overflow:hidden; margin-top:50px; padding:56px 32px 104px; border-top:1px solid ${hexToRgba(p.signals.lavender,.36)}; background:radial-gradient(ellipse at 0% 100%,${hexToRgba(p.blue,.2)},transparent 60%),radial-gradient(ellipse at 90% 60%,${hexToRgba(p.violet,.12)},transparent 60%),${p.navigationGround}; color:${p.buttonInk}; font-family:inherit; }
    ${scope} [data-testid="premium-footer-main"] { display:grid; grid-template-columns:210px minmax(0,1fr) 260px; gap:30px; z-index:1; width:100%; max-width:1472px; align-self:center; }
    ${scope} [data-testid="premium-footer-brand"] { gap:17px; }
    ${scope} [data-testid="premium-footer-brand"] > div { color:${hexToRgba(p.buttonInk,.78)}; font-size:13px; line-height:21px; max-width:200px; }
    ${scope} [data-testid="premium-footer-brand"] > a:last-child { font-size:12px; color:${p.signals.lavender}; display:flex; min-height:44px; align-items:center; }
    ${scope} [data-testid="premium-footer-socials"] { flex-direction:row; gap:8px; }
    ${scope} [data-testid="premium-footer-socials"] a { display:flex; width:44px; height:44px; align-items:center; justify-content:center; background:${hexToRgba(p.buttonInk,.06)} !important; color:${p.buttonInk} !important; border-color:${hexToRgba(p.signals.lavender,.16)} !important; }
    ${scope} [data-testid="premium-footer-links"] { display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:14px; }
    ${scope} [data-testid="premium-footer-group"] { gap:0; }
    ${scope} [data-testid="premium-footer-group"] > div { font-size:13px; font-weight:700; color:${p.buttonInk}; margin-bottom:10px; line-height:19px; }
    ${scope} [data-testid="premium-footer-group"] a { min-height:44px; display:flex; align-items:center; font-size:12px; line-height:17px; color:${hexToRgba(p.buttonInk,.75)}; text-decoration:none; padding:4px 0; }
    ${scope} [data-testid="premium-footer-group"] a:hover { color:${p.signals.lavender}; }
    ${scope} [data-testid="premium-footer-updates"] { align-self:start; position:relative; border:1px solid ${hexToRgba(p.signals.lavender,.4)}; border-radius:20px; padding:25px 16px 16px; gap:12px; margin-top:30px; background:radial-gradient(ellipse at 90% 0%,${hexToRgba(p.violet,.18)},transparent 75%),linear-gradient(130deg,${hexToRgba(p.buttonInk,.085)},${hexToRgba(p.buttonInk,.025)}); box-shadow:inset 0 1px ${hexToRgba(p.buttonInk,.1)},0 12px 32px ${hexToRgba(p.navy,.4)}; backdrop-filter:blur(12px); }
    ${scope} [data-testid="premium-footer-updates"] > div { font-size:12px; line-height:19px; color:${hexToRgba(p.buttonInk,.8)}; }
    ${scope} [data-testid="premium-footer-updates"] [role="heading"] { font-size:15px; font-weight:600; color:${p.buttonInk}; }
    ${scope} [data-testid="premium-footer-sculpture"] { position:absolute; width:135px; height:135px; top:-90px; right:-5px; pointer-events:none; }
    ${scope} [data-story-active="true"] [data-testid="premium-footer-sculpture"] { animation:menu-object-float 12s ease-in-out infinite; }
    ${scope} [data-testid="premium-updates-field"] { flex-direction:row; align-items:center; gap:4px; border:1px solid ${hexToRgba(p.signals.lavender,.3)}; border-radius:13px; background:${hexToRgba(p.buttonInk,.06)}; transition:box-shadow .25s,border-color .25s; }
    ${scope} [data-testid="premium-updates-field"]:focus-within { border-color:${p.signals.lavender}; box-shadow:0 0 0 3px ${hexToRgba(p.violet,.16)}; }
    ${scope} [data-testid="premium-updates-field"] input { color:${p.buttonInk} !important; }
    ${scope} [data-testid="premium-updates-field"] input::placeholder { color:${hexToRgba(p.buttonInk,.68)} !important; }
    ${scope} [data-testid="premium-updates-field"] button { color:${p.buttonInk} !important; background:linear-gradient(130deg,${p.blue},${p.violet}) !important; }
    ${scope} [data-testid="premium-updates-disclosure"] { font-size:11px !important; line-height:17px !important; color:${hexToRgba(p.buttonInk,.68)} !important; }
    ${scope} [data-testid="premium-footer-waves"] { position:absolute; left:-3%; right:-3%; bottom:-20px; height:240px; opacity:.56; pointer-events:none; mask-image:linear-gradient(180deg,transparent,black 38%); }
    ${scope} [data-story-active="true"] [data-testid="premium-footer-waves"] { animation:footer-wave-flow 22s ease-in-out infinite alternate; }
    @keyframes footer-wave-flow { from { transform:translateX(-1%) scale(1.02); } to { transform:translateX(1%) scale(1.06); } }
    ${scope} [data-testid="premium-footer-legal"] { z-index:1; width:100%; max-width:1472px; align-self:center; margin-top:36px; border-top:1px solid ${hexToRgba(p.buttonInk,.12)}; padding-top:16px; flex-direction:row; flex-wrap:wrap; align-items:center; gap:20px; justify-content:space-between; }
    ${scope} [data-testid="premium-footer-legal"] > div { color:${hexToRgba(p.buttonInk,.7)}; font-size:11px; line-height:18px; }
    ${scope} [data-testid="premium-footer-legal"] > div:last-child { flex-direction:row; align-items:center; flex-wrap:wrap; gap:12px; }
    ${scope} [data-testid="premium-footer-legal"] :is(a,button) { color:${hexToRgba(p.buttonInk,.8)} !important; min-height:44px; display:flex; align-items:center; font-size:11px; }
    ${scope} [data-testid="premium-footer-legal"] button div { color:${hexToRgba(p.buttonInk,.8)} !important; }
    @media (max-width:1119px) { ${scope} [data-testid="premium-footer-main"] { grid-template-columns:1fr 1fr; } ${scope} [data-testid="premium-footer-links"] { grid-column:1 / -1; grid-row:2; } ${scope} [data-testid="premium-footer-updates"] { margin-top:35px; } }

    ${scope} #fs-header-row a :is(span,div), ${scope} #fs-header-row button :is(span,div) { color:${p.buttonInk} !important; }
    ${scope} header [data-material="satin"][data-variant="icon"] { --glass-ground:${hexToRgba(p.navigationGround,.65)}; background:var(--glass-body) !important; border-color:${hexToRgba(p.signals.lavender,.25)} !important; }
    ${scope} #fs-header-row > a { width:200px; }
    ${scope} #fs-header-row > a img { width:200px !important; }
    ${scope} #fs-header-row > a > div { width:200px !important; }
    ${scope} [data-testid="premium-capability-link"] :is(span,div) { color:${p.buttonInk} !important; }
    ${scope} [data-testid="premium-capability-link"] [data-testid="premium-capability-description"] { color:${hexToRgba(p.buttonInk,.72)} !important; }
    ${scope} [data-testid="premium-menu-explore"] { background:linear-gradient(110deg,${p.blue},${p.violet}) !important; }
    ${scope} [data-testid="premium-menu-feature-title"] { font-size:21px; line-height:26px; }
    ${scope} [data-testid="premium-footer-group"] [role="heading"] { color:${p.buttonInk} !important; }
    ${scope} [data-testid="premium-footer-updates"] [data-testid="premium-updates-field"] :is(button,button *) { color:${p.buttonInk} !important; }
    ${scope} [data-testid="premium-footer-updates"] > div:first-of-type > :first-child { color:${p.signals.lavender} !important; }
    ${scope} [data-testid="premium-footer-waves"] img { object-position:50% 100%; }
    ${scope} [data-testid="premium-footer-legal"] button > :last-child { background:${hexToRgba(p.buttonInk,.08)} !important; color:${hexToRgba(p.buttonInk,.8)} !important; }
    @media (max-width:639px) { ${scope} #fs-header-row > a > div,${scope} #fs-header-row > a img { width:100% !important; } }

    ${scope} [data-testid="public-mega-panel"]::before { content:''; position:absolute; top:-18px; height:18px; left:0; right:0; }
    ${scope} header[data-menu-closing="true"] [data-testid="public-mega-panel"] { animation:fs-menu-out .18s ease forwards !important; }
    @keyframes fs-menu-out { to { opacity:0; translate:0 -5px; } }
    ${scope} #fs-header-navigation [data-testid="premium-menu-explore"][data-material="satin"] { background:var(--glass-body) !important; border-color:${hexToRgba(p.signals.lavender,.45)} !important; }
    ${scope} [data-testid="premium-capability-link"] [data-testid="premium-menu-icon"] > * { color:rgb(var(--satin-rgb)) !important; }
    ${scope} [data-testid="premium-menu-character"] { height:340px; position:relative; overflow:hidden; }
    ${scope} [data-testid="premium-menu-character"] picture { position:absolute; left:-35px; bottom:-40px; width:380px !important; height:380px !important; }
    ${scope} [data-testid="premium-menu-character"] img { object-fit:contain !important; }
    ${scope} [data-testid="premium-footer-socials"] a * { color:${p.buttonInk} !important; }
    ${scope} [data-testid="premium-footer-updates"] [role="alert"] { color:${p.signals.coral} !important; font-size:12px; }
    ${scope} [data-testid="premium-footer-legal"] { background:transparent; }
    /* Mobile fixes: intrinsic text width must never enlarge a dashboard row. */
    @media (max-width:639px) {
      ${scope} header { margin:8px 10px 0; border-radius:24px; }
      ${scope} #fs-header-row { min-height:60px; padding:6px 12px; gap:8px; }
      ${scope} #fs-header-row > a { width:120px !important; min-width:0; flex-shrink:1; }
      ${scope} #fs-header-compact { flex-shrink:0; gap:6px; }
      ${scope} [data-testid="ask-flowagent-nav"] { min-height:40px !important; font-size:12px; padding:0 11px !important; }
      ${scope} [data-testid="ask-flowagent-nav"] > div { font-size:12px !important; }
      ${scope} [data-testid="os-heading"] { flex-direction:column; align-items:stretch; width:100%; min-width:0; }
      ${scope} [data-testid="os-heading"] > div:first-child { max-width:100%; min-width:0; width:100%; }
      ${scope} [data-testid="os-heading"] > div:first-child > div:first-child { font-size:25px !important; line-height:31px !important; white-space:normal !important; overflow-wrap:anywhere; }
      ${scope} [data-testid="os-heading-controls"] { justify-content:flex-start !important; width:100%; gap:8px !important; }
      ${scope} [data-testid="premium-activity-tabs"] { width:100%; flex-wrap:wrap; gap:6px !important; }
      ${scope} [data-testid="premium-activity-tabs"] > * { min-height:44px !important; flex-grow:1; justify-content:center; }
      ${scope} [data-testid="os-toolbar-controls"] { flex-direction:column; align-items:stretch; width:100%; gap:8px; }
      ${scope} [data-testid="os-toolbar-controls"] > :first-child { width:100%; }
      ${scope} [data-testid="os-connection-search"] { width:100% !important; min-width:0; flex-shrink:1; }
      ${scope} [data-testid="os-demo-status"] { align-self:flex-start; flex:none !important; }
      ${scope} [data-testid="commerce-section-selector"] { background:linear-gradient(115deg,${hexToRgba(p.blue,.07)},${hexToRgba(p.signals.lavender,.06)}) !important; border:1px solid ${hexToRgba(t.text,.1)} !important; box-shadow:inset 0 1px ${hexToRgba(p.buttonInk,.1)} !important; }
      ${scope} [data-testid="premium-site-footer"] { padding:42px 22px 120px; margin-top:24px; }
      ${scope} [data-testid="premium-footer-main"] { display:flex; flex-direction:column; gap:30px; }
      ${scope} [data-testid="premium-footer-brand"] { gap:13px; }
      ${scope} [data-testid="premium-footer-brand"] > div { max-width:none; }
      ${scope} [data-testid="premium-footer-links"] { grid-template-columns:repeat(2,minmax(0,1fr)); gap:24px 20px; }
      ${scope} [data-testid="premium-footer-updates"] { margin-top:45px; align-self:stretch; padding-top:30px; }
      ${scope} [data-testid="premium-footer-sculpture"] { top:-85px; width:120px; height:120px; }
      ${scope} [data-testid="premium-footer-legal"] { flex-direction:column; align-items:flex-start; gap:8px; }
      ${scope} [data-testid="premium-footer-legal"] > div:last-child { gap:8px 12px; }
    }
    @media (max-width:360px) { ${scope} #fs-header-row > a { width:102px !important; } ${scope} [data-testid="ask-flowagent-nav"] { padding:0 8px !important; } }

    @media (prefers-reduced-motion: reduce) {
      ${scope} *, ${scope} *::before, ${scope} *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
      ${scope} [data-testid="public-primary-button"]:hover, ${scope} [data-testid="public-secondary-button"]:hover { transform: none; }
    }
  `,
  );
}

/** A hydration-safe client snapshot for motion-related labels and review preferences. */
const subscribeHydration = () => () => {};
export function useClientHydrated() {
  return useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false,
  );
}
