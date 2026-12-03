import { useNavigation, usePathname } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import type { ThemeTokens } from '@/theme/tokens';
import { BP } from '@/theme/use-responsive';
import { useTokens } from '@/theme/v5-theme-provider';
import { pageView } from '@/lib/analytics';
import { ConsentNotice } from './consent';
import { Seo, type SeoProps } from './seo';
import { MAIN_CONTENT_ID, SiteHeader } from './site-header';
import { V5PageEnd, V5SiteFooter } from './v5-footer';
import { usePremiumPublicPresentation } from '@/lib/public-presentation';
import { PublicPageExperience } from './public-page-experience';
import { SectionSequence } from '@/components/public/ui';

export type PageShellProps = Omit<SeoProps, 'title' | 'description'> & {
  children: React.ReactNode;
  presentation?: 'premium';
  overlay?: React.ReactNode;
  onAskFlowAgent?: () => void;
  /** browser tab title; " — FlowSmartly" is appended */
  title: string;
  description?: string;
  /** show the gradient growth CTA above the footer */
  cta?: boolean;
  /**
   * 'compact' (default) = footer nav + legal bar only.
   * 'full' = the marketing stack (outcomes proof, pricing, CTA) — the home page.
   */
  footer?: 'compact' | 'full';
};

/**
 * Every public page is header → scrollable content → footer. Pages supply only
 * their own sections; the chrome, the max-width column and the page background
 * live here so all routes line up with each other.
 */
export function PageShell(props: PageShellProps) {
  const premium = usePremiumPublicPresentation();
  const navigation = useNavigation();
  const currentPath = usePathname();
  const [pagePath] = useState(currentPath);
  const [focused, setFocused] = useState(true);
  const scrollPosition = useRef(0);
  useEffect(() => {
    const synchronize = () => setFocused(navigation.isFocused());
    synchronize();
    const focus = navigation.addListener('focus', synchronize);
    const blur = navigation.addListener('blur', synchronize);
    return () => {focus();blur();};
  }, [navigation]);
  // Expo retains visited routes. Release their expensive public scenes, media,
  // observers and DOM while retaining the route's own state and scroll offset.
  if (Platform.OS === 'web' && !focused) return null;
  const lifecycle = {pagePath,scrollPosition,onScrollPositionChange:(offset:number)=>{if(navigation.isFocused())scrollPosition.current=offset;}};
  if(props.presentation === 'premium' || !premium) return <PageShellContent {...props} {...lifecycle} />;
  return <PublicPageExperience pathname={pagePath}>{({ask,overlay,sections})=><PageShellContent {...props} {...lifecycle} presentation="premium" detail onAskFlowAgent={ask} overlay={props.overlay ?? overlay}>{sections(props.children)}</PageShellContent>}</PublicPageExperience>;
}

function PageShellContent({
  children,
  title,
  description,
  cta = true,
  footer = 'compact',
  presentation,
  detail = false,
  overlay,
  onAskFlowAgent,
  pagePath,
  scrollPosition,
  onScrollPositionChange,
  ...seo
}: PageShellProps & {detail?:boolean;pagePath:string;scrollPosition:{readonly current:number};onScrollPositionChange:(offset:number)=>void}) {
  const t = useTokens();
  const styles = useMemo(() => createStyles(t), [t]);
  const publicPath = pagePath;
  const [initialOffset] = useState(() => ({x:0,y:scrollPosition.current}));
  const mainRef = useRef<View>(null);
  const scrollRef = useRef<ScrollView>(null);
  useEffect(() => {
    if (!initialOffset.y) return;
    const frame = requestAnimationFrame(() => scrollRef.current?.scrollTo({y:initialOffset.y,animated:false}));
    return () => cancelAnimationFrame(frame);
  }, [initialOffset]);
  const [scrolled,setScrolled] = useState(false);
  useRoutePageView(title,pagePath);

  return (
    <View {...{dataSet:{premiumPublic:presentation==='premium'?'true':undefined,publicRoute:encodeURIComponent(publicPath),pageKind:detail?'detail':'home'}}} nativeID={presentation === 'premium' && scrolled ? 'premium-scrolled' : undefined} testID={presentation === 'premium' ? detail ? 'premium-public-page' : 'premium-home' : undefined} style={styles.page}>
      <Seo title={title} description={description} {...seo} />
      <SiteHeader mainRef={mainRef} presentation={presentation} onAskFlowAgent={onAskFlowAgent} />
      <ScrollView ref={scrollRef} testID="public-page-scroll" contentOffset={initialOffset} onScroll={(event) => {onScrollPositionChange(event.nativeEvent.contentOffset.y);if(presentation === 'premium')setScrolled(event.nativeEvent.contentOffset.y > 24);}} scrollEventThrottle={32} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={[styles.content,presentation === 'premium' && {paddingBottom:0}] }>
          {/*
            THE PAGE'S ONE `<main>`.

            `role="main"` is the typed spelling react-native-web turns into a
            real `<main>` element (see the note in `site-header.tsx`), and
            `tabIndex={-1}` is what lets the skip link put focus *in here*
            rather than only scrolling to it — the element is never a tab stop
            of its own.

            The marketing stack that closes a page lives inside it, because
            outcomes, pricing and the growth CTA are page content. Only the
            link directory and the legal bar are `contentinfo`, and they are
            deliberately a SIBLING below: a `<footer role="contentinfo">`
            nested inside `<main>` is its own violation.
          */}
          <View ref={mainRef} nativeID={MAIN_CONTENT_ID} role="main" tabIndex={-1}>
            {/* Hands each section its position on the page, so the separator
                between two of them is drawn without every route asking. */}
            <SectionSequence deferOffscreen={presentation === 'premium' && pagePath === '/'}>{children}</SectionSequence>
            <V5PageEnd
              showProof={footer === 'full' && presentation !== 'premium'}
              showIntegrations={false}
              showPricing={footer === 'full'}
              showCta={cta}
            />
          </View>
          <V5SiteFooter presentation={presentation} />
        </View>
      </ScrollView>
      {/* Outside the ScrollView so the notice pins to the viewport rather than
          to the bottom of a 6,000px page. */}
      {overlay}
      <ConsentNotice />
    </View>
  );
}

/**
 * The route that has been reported, shared by every screen.
 *
 * It is module state on purpose. Exactly one route is focused at a time, so
 * "which route did we last report" is a property of the app, not of a screen —
 * and a screen-local ref would be reset by a remount (React's dev double-mount,
 * or a recovered concurrent render), which is what made the first attempt at
 * this fire twice on the initial load.
 */
let reportedPath: string | null = null;

/**
 * Exactly one `page_view` per route change.
 *
 * The trap this replaces: expo-router keeps a visited screen mounted, and
 * `usePathname()` is global. A plain `useEffect(…, [pathname, title])` therefore
 * re-fired on *every* still-mounted screen each time the route changed — each
 * one reporting the new path under its own, now wrong, title, so the Nth
 * navigation emitted N page views.
 *
 * Three things make this one event:
 *
 *  - **Focus, not pathname, is the trigger.** `navigation.isFocused()` reads the
 *    live navigation state, unlike `useIsFocused()`, whose boolean lags a blur
 *    by an event tick — long enough for a backgrounded screen to report the
 *    route that is replacing it.
 *  - **The path is captured at mount**, which is the one moment the global
 *    pathname is certainly this screen's own: the screen is being created *for*
 *    that route. Reading the live pathname when a blurred screen is re-focused
 *    gives the path it was blurred at, because the focus event beats the
 *    re-render. (A screen instance therefore means one URL. True for every
 *    route here; a future dynamic route that changes params while staying
 *    mounted would need its own signal, since no focus change happens at all.)
 *  - **`reportedPath` collapses repeats**, so a remount, an extra focus event or
 *    a click on the link for the page you are already on cannot double count,
 *    while A → B → A reports A twice, which is what it is.
 */
function useRoutePageView(title: string, ownPath: string) {
  const navigation = useNavigation();
  // The route identity survives releasing and restoring its presentation.

  useEffect(() => {
    if (!navigation) return;
    const report = () => {
      // A blurred screen never reports, whatever it is re-subscribed by.
      if (!navigation.isFocused()) return;
      if (reportedPath === ownPath) return;
      reportedPath = ownPath;
      pageView(ownPath, title);
    };
    // Focused already: either the first load or this effect re-running after a
    // route change, both of which happen after the 'focus' event has passed.
    report();
    return navigation.addListener('focus', report);
  }, [navigation, ownPath, title]);
}

function createStyles(t: ThemeTokens) {
  return StyleSheet.create({
    page: { flexGrow: 1, flexShrink: 1, flexBasis: 'auto', backgroundColor: t.background },
    scrollContent: { alignItems: 'stretch' },
    content: {
      width: '100%',
      maxWidth: BP.maxContent,
      alignSelf: 'center',
      backgroundColor: t.background,
      paddingBottom: 48,
    },
  });
}
