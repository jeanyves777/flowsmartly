import { POST_INDEX } from '@/content/posts.generated';
import { CHANGELOG } from '@/content/changelog.generated';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { Artwork } from './artwork';
import { Media, ResponsiveArt } from './media';
import { Reveal, usePublicMotionPaused, useReducedMotion, useSceneVisible } from './motion';
import { Heading, SatinControl, useTypeScale } from './ui';
import { hexToRgba, premiumTokens } from '@/theme/tokens';
import { useLayout } from '@/theme/use-responsive';
import { useTokens } from '@/theme/v5-theme-provider';

export type EditorialSceneKind = 'resources' | 'guides' | 'templates' | 'help' | 'developer' | 'changelog' | 'blog' | 'news';

/** Route-owned editorial composition, rather than a decoration below an unchanged hero. */
export function EditorialHeroLayout({ children, visual }: { children: ReactNode; visual: ReactNode }) {
  const l = useLayout();
  return <View {...{ dataSet: { editorialComposition: 'hero' } }} style={{ width: '100%', minWidth: 0, flexDirection: l.isStacked ? 'column' : 'row', alignItems: l.isStacked ? 'stretch' : 'center', gap: l.isPhone ? 30 : 48 }}>
    <View style={{ minWidth: 0, flexGrow: 1, flexShrink: 1, flexBasis: l.isStacked ? 'auto' : 0 }}>{children}</View>
    <View style={{ minWidth: 0, flexGrow: 1, flexShrink: 1, flexBasis: l.isStacked ? 'auto' : 0 }}>{visual}</View>
  </View>;
}

const COPY: Record<EditorialSceneKind, { label: string; title: string; eyebrow: string; items: string[]; art: string }> = {
  resources: { label: 'THE KNOWLEDGE DESK', title: 'A clearer next step.', eyebrow: 'Guides · stories · references', items: ['Find your starting point', 'Explore a practical playbook', 'Keep the reference close'], art: 'editorial/guide-playbook-cover' },
  guides: { label: 'THE OPERATOR’S PLAYBOOK', title: 'From the page to the work.', eyebrow: 'Positioning / demand / retention', items: ['Define the direction', 'Build the growth system', 'Review what worked'], art: 'editorial/guide-playbook-cover' },
  templates: { label: 'THE CREATIVE LIBRARY', title: 'Make the first draft yours.', eyebrow: 'Illustrative template previews', items: ['Social campaign', 'Email campaign', 'Storefront layout'], art: 'editorial/template-library' },
  help: { label: 'YOUR SUPPORT WORKSPACE', title: 'Find the right answer.', eyebrow: 'Start with a topic. Go deeper.', items: ['Getting started', 'Connections & permissions', 'Guides and tutorials'], art: 'editorial/resource-getting-started' },
  developer: { label: 'PUBLIC REFERENCE', title: 'Clear interfaces. Real endpoints.', eyebrow: 'Read-only service information', items: ['Service status & version', 'Published news feed', 'Canonical news URLs'], art: 'editorial/resource-deliverability' },
  changelog: { label: 'THE RELEASE JOURNAL', title: 'The details behind progress.', eyebrow: 'Published changes · source archive', items: ['New capabilities', 'Product improvements', 'Fixes and refinements'], art: 'editorial/resource-getting-started' },
  blog: { label: 'THE BUILDER’S JOURNAL', title: 'Inside the decisions.', eyebrow: 'Notes from the people doing the work', items: ['The architecture', 'The tradeoffs', 'The lessons learned'], art: 'editorial/guide-playbook-cover' },
  news: { label: 'THE NEWS DESK', title: 'Follow the source.', eyebrow: 'Published reporting · attached sources', items: ['Explore the latest headlines', 'Read a daily briefing', 'Trace the original reporting'], art: 'editorial/resource-deliverability' },
};

/** Real layered reading surfaces. Text and preview selection remain native frontend elements. */
export function EditorialProductScene({ kind }: { kind: EditorialSceneKind }) {
  const t = useTokens(), l = useLayout(), type = useTypeScale(), p = premiumTokens(t);
  const [active, setActive] = useState(0);
  const config = COPY[kind];
  const tones = [p.signals.electric, p.signals.lavender, p.signals.champagne];
  const inks = [p.signalInk.electric, p.signalInk.lavender, p.signalInk.champagne];
  const ref = useRef<View>(null), visible = useSceneVisible(ref), reduced = useReducedMotion(), paused = usePublicMotionPaused();
  const drift = useSharedValue(0);
  useEffect(() => {
    cancelAnimation(drift);
    if (!reduced && !paused && visible) drift.value = withRepeat(withTiming(1, { duration: 5200, easing: Easing.inOut(Easing.sin) }), -1, true);
    else drift.value = 0;
    return () => cancelAnimation(drift);
  }, [reduced, paused, visible, drift]);
  const artMotion = useAnimatedStyle(() => ({ transform: [{ translateY: drift.value * -7 }] }));
  const post = POST_INDEX[active % Math.max(1, POST_INDEX.length)];
  const release = CHANGELOG[active % Math.max(1, CHANGELOG.length)];
  const endpoint = ['https://api.flowsmartly.com/health/live', 'https://flowsmartly.com/_news/feed.json', 'https://flowsmartly.com/_news/sitemap.xml'][active];
  return <View ref={ref} {...{ dataSet: { editorialScene: kind } }} style={{ minWidth: 0, width: '100%', paddingVertical: 20 }}>
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{position:'absolute',inset:0,overflow:'hidden',borderRadius:26}}>
    <LinearGradient pointerEvents="none" colors={[hexToRgba(tones[active], .10), hexToRgba(p.signals.turquoise, .04), hexToRgba(t.surface, 0)]} style={{ position: 'absolute', inset: 0, borderRadius: 38 }} />
    {(kind === 'resources' || kind === 'guides') ? <Animated.View pointerEvents="none" style={[{position:'absolute',right:0,top:-20,width:'45%',height:l.isPhone?135:185,opacity:.85},artMotion]}><ResponsiveArt name="premium/learning-atlas" alt="" style={{width:'100%',height:'100%'}} /></Animated.View> : null}
    <View pointerEvents="none" style={{ position: 'absolute', top: 15, right: 8, width: '66%', height: '75%', borderWidth: 1, borderColor: hexToRgba(tones[active], .25), backgroundColor: hexToRgba(t.surfaceRaised, .7), borderRadius: 22, transform: [{ rotate: '7deg' }] }} />
    </View>
    <View style={{ marginRight: l.isPhone ? 8 : 24, marginTop: 20, borderWidth: 1, borderColor: t.border, borderRadius: 22, overflow: 'hidden', backgroundColor: hexToRgba(t.surfaceRaised, .94), shadowColor: p.shadow, shadowRadius: 25, shadowOffset: { width: 0, height: 14 }, shadowOpacity: .2 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 15, borderBottomWidth: 1, borderColor: t.border, gap: 8 }}>
        <Text style={[type.caption, { color: t.textMuted, letterSpacing: 1 }]}>{config.label}</Text>
        <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: tones[active] }} />
      </View>
      {kind === 'developer' ? <View style={{padding: l.isPhone?18:28, gap:20}}>
        <Text style={[type.caption,{color:p.signalInk.turquoise}]}>GET / {['SERVICE STATUS','NEWS FEED','NEWS SITEMAP'][active]}</Text>
        <Heading level={2} style={[type.h3,{color:t.text}]}>{config.items[active]}</Heading>
        <View style={{borderLeftWidth:2,borderColor:tones[active],paddingLeft:16,gap:12}}><Text selectable style={[type.bodySm,{color:t.text}]}>{endpoint}</Text><Text style={[type.bodySm,{color:t.textMuted}]}>Public, read-only information. Workspace operations require authorization.</Text></View>
        <Text style={[type.caption,{color:t.textMuted}]}>REFERENCE EXAMPLE · NO REQUEST IS EXECUTED</Text>
      </View> : kind === 'changelog' && release ? <View style={{padding:l.isPhone?18:26,gap:16}}>
        <View style={{flexDirection:'row',justifyContent:'space-between',gap:12}}><Text style={[type.caption,{color:t.textMuted}]}>{release.date}</Text><Text style={[type.caption,{color:inks[active]}]}>{release.kind.toUpperCase()}</Text></View>
        <Heading level={2} style={[type.h3,{color:t.text}]}>{release.title}</Heading>
        <Text numberOfLines={4} style={[type.bodySm,{color:t.textMuted}]}>{release.lines[0]}</Text>
        <View style={{height:3,borderRadius:2,backgroundColor:hexToRgba(tones[active],.22)}} />
      </View> : kind === 'blog' && post ? <View style={{padding:l.isPhone?16:22,gap:16}}>
        {post.art ? <Media name={post.art} alt={post.artAlt??post.title} style={{height:l.isPhone?120:155,width:'100%'}} radius={12}/> : null}
        <Text style={[type.caption,{color:t.textMuted}]}>{post.topic.toUpperCase()} / {post.author}</Text>
        <Heading level={2} style={[type.h3,{color:t.text}]}>{post.title}</Heading>
      </View> : kind === 'news' ? <View style={{padding:l.isPhone?20:28,gap:20}}>
        <Heading level={2} style={[type.h2,{color:t.text}]}>{config.title}</Heading>
        {['The headline','The context','The source'].map((label,i)=><View key={label} style={{flexDirection:'row',gap:16,alignItems:'center',paddingBottom:14,borderBottomWidth:i<2?1:0,borderColor:t.border}}><Text style={[type.h3,{color:inks[i]}]}>{String(i+1).padStart(2,'0')}</Text><View style={{gap:4,flexShrink:1}}><Text style={[type.bodySm,{color:t.text}]}>{label}</Text><Text style={[type.caption,{color:t.textMuted}]}>{['Published items, clearly labelled.','Reporting stays distinct from analysis.','Dates and links stay attached.'][i]}</Text></View></View>)}
      </View> : kind === 'help' ? <View style={{padding:l.isPhone?18:26,gap:16}}>
        <Heading level={2} style={[type.h3,{color:t.text}]}>{config.title}</Heading>
        {config.items.map((item,i)=><View key={item} style={{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:12,borderBottomWidth:1,borderColor:t.border}}><View style={{width:8,height:8,borderRadius:4,backgroundColor:tones[i]}}/><Text style={[type.bodySm,{color:t.text,flexShrink:1}]}>{item}</Text></View>)}
        <Text style={[type.caption,{color:t.textMuted}]}>Use the search to explore published help.</Text>
      </View> : <View style={{ flexDirection: 'row', gap: 14, padding: l.isPhone ? 16 : 22, alignItems: 'center' }}>
        <View style={{ flexGrow: 1, flexShrink: 1, flexBasis: 0, gap: 12 }}>
          <Text style={[type.caption, { color: t.textMuted }]}>{config.eyebrow}</Text>
          <Heading level={2} style={[type.h3, { color: t.text }]}>{config.title}</Heading>
          <Text style={[type.bodySm, { color: t.textMuted }]}>{config.items[active]}</Text>
          <View style={{gap:8}}>{['01 / Read','02 / Adapt','03 / Put it to work'].map((item,i)=><Text key={item} style={[type.caption,{color:i===active?inks[active]:t.textSubtle}]}>{item}</Text>)}</View>
        </View>
        <Animated.View style={[{ width: '40%', minWidth: 0 }, artMotion]}>
          {kind === 'templates' ? <Media name={active === 2 ? 'scenes/storefront-hero' : 'scenes/campaign-spring-product'} alt="Illustrative creative media preview" style={{ width: '100%', height: l.isPhone ? 185 : 225 }} radius={14} /> : <Artwork name={config.art} alt="Editorial resource artwork" height={l.isPhone ? 180 : 220} surface="bare" inset={0} radius={12} />}
        </Animated.View>
      </View>}
      {kind !== 'help' && kind !== 'news' ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', padding: 12, gap: 7, borderTopWidth: 1, borderColor: t.border }}>
        {config.items.map((item, i) => <SatinControl key={item} variant="tab" tone={i === 1 ? 'lavender' : i === 2 ? 'champagne' : 'electric'} selected={i === active} accessibilityRole="button" aria-pressed={i === active} accessibilityLabel={`Preview ${item}`} onPress={() => setActive(i)} style={{ minHeight: 44, paddingHorizontal: 10, paddingVertical: 10, justifyContent: 'center', flexGrow: l.isPhone ? 1 : 0 }}><Text style={[type.caption, { color: t.text }]}>{kind === 'templates' ? ['Social', 'Email', 'Storefront'][i] : kind === 'developer' ? ['Status','Feed','Sitemap'][i] : kind === 'changelog' ? ['Latest','Previous','Archive'][i] : kind === 'blog' ? ['Story 01','Story 02','Story 03'][i] : ['Discover', 'Explore', 'Reference'][i]}</Text></SatinControl>)}
      </View> : null}
    </View>
    <Reveal delay={120} distance={9} style={{ alignSelf: 'flex-end', marginTop: -7, marginRight: 4, width: '76%', borderWidth: 1, borderColor: hexToRgba(tones[active], .3), borderRadius: 14, padding: 13, backgroundColor: t.surface, gap: 4 }}>
      <Text style={[type.caption, { color: t.textMuted }]}>{kind === 'developer' ? 'GET · PUBLIC ENDPOINT' : kind === 'news' ? 'EDITORIAL PRINCIPLE' : 'MAKE IT PRACTICAL'}</Text>
      <Text selectable={kind === 'developer'} style={[type.bodySm, { color: t.text }]}>{kind === 'developer' ? 'Standard HTTP · no SDK required' : kind === 'news' ? 'Every story keeps its sources.' : 'Read, adapt, then take your next step.'}</Text>
    </Reveal>
  </View>;
}
