import FontAwesome6 from '@/components/public/font-awesome';
import { createContext, createElement, useContext, useMemo, useState } from 'react';
import { Link } from 'expo-router';
import { Platform, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { accentText, hexToRgba, premiumTokens, type ThemeTokens } from '@/theme/tokens';
import { useLayout, type Layout } from '@/theme/use-responsive';
import { useTokens } from '@/theme/v5-theme-provider';
import { Reveal, useReducedMotion } from './motion';
import { ResponsiveArt } from './media';
import { ROUTES } from './nav';
import { Heading, SatinControl, SectionLabel, useOpenSection, useTypeScale, type TypeScale } from './ui';

/**
 * The company behind FlowSmartly.
 *
 * FlowSmartly is the product; General Computing Solutions is the entity that
 * provides it. The distinction surfaces only where it legally has to — the
 * contracting party, the data controller, the address on a contact card.
 * Everywhere else on the site the product is what a visitor is dealing with,
 * and naming the parent in the interface would be noise rather than clarity.
 *
 * One definition, imported by all five legal pages. It used to be the same
 * string copied into five route files, which is precisely how they were free to
 * drift apart from each other — and did.
 */
export const LEGAL_ENTITY = 'General Computing Solutions';
export const REGISTERED_ADDRESS = '9 Pearl St, Adams, MA 01220, USA';

export type DocSection = { id: string; title: string };

/* ------------------------------------------------------------------ */
/* layout                                                              */
/* ------------------------------------------------------------------ */

const LegalSections = createContext<DocSection[]>([]);
const POLICIES = [
  { title: 'Privacy Policy', href: ROUTES.privacy },
  { title: 'Terms of Service', href: ROUTES.terms },
  { title: 'Cookie Policy', href: ROUTES.cookies },
  { title: 'GDPR', href: ROUTES.gdpr },
  { title: 'SMS Terms', href: ROUTES.smsTerms },
];

export function LegalLayout({title,updated,intro,sections,sidebarCard,aside,children}:{
  title:string; updated:string; intro:string; sections:DocSection[];
  sidebarCard?:React.ReactNode; aside?:React.ReactNode; children:React.ReactNode;
}) {
  const styles=useDocStyles(),type=useTypeScale(),l=useLayout(),t=useTokens(),open=useOpenSection();
  const [indexOpen,setIndexOpen]=useState(false),[active,setActive]=useState(0);
  const reduced=useReducedMotion();
  const index=sections.map((section,i)=>{
    const content=<><Text style={styles.indexNumber}>{String(i+1).padStart(2,'0')}</Text><Text style={[styles.railLink,active===i&&styles.railLinkActive]}>{section.title}</Text></>;
    const activate=()=>{setActive(i);setIndexOpen(false);};
    return Platform.OS==='web' ? createElement('a',{
      key:section.id,href:`#${section.id}`,'aria-current':active===i?'location':undefined,
      style:{display:'flex',alignItems:'baseline',gap:12,padding:'10px 0',textDecoration:'none',borderBottom:`1px solid ${t.border}`},
      onClick:(event:React.MouseEvent<HTMLAnchorElement>)=>{
        const target=document.getElementById(section.id);if(!target)return;
        event.preventDefault();activate();window.history.replaceState(null,'',`#${section.id}`);
        requestAnimationFrame(()=>target.scrollIntoView({behavior:reduced?'auto':'smooth',block:'start'}));
      },
    },content) : <SatinControl key={section.id} variant="navigation" selected={active===i} onPress={activate} style={styles.railRow}>{content}</SatinControl>;
  });
  return <LegalSections.Provider value={sections}><View style={[open,styles.shell]}>
    <View style={styles.hero}>
      <View style={styles.heroAtmosphere}><ResponsiveArt name="premium/os-atmospheric-silk" alt="" priority fit="cover" style={{width:'100%',height:'100%',opacity:t.ground==='dark'?.4:.17}} /></View>
      <Reveal style={styles.heroCopy} distance={16}>
        <SectionLabel>FLOWSMARTLY / LEGAL</SectionLabel>
        <Heading level={1} style={[type.display,styles.title]}>{title}</Heading>
        <View style={styles.updatedRow}><FontAwesome6 name="calendar-check" size={14} color={t.textMuted} aria-hidden/><Text style={[type.caption,styles.updated]}>Last updated {updated}</Text></View>
        <Text style={[type.body,styles.intro]}>{intro}</Text>
      </Reveal>
      <Reveal distance={12} delay={70} style={styles.heroArt}><ResponsiveArt name="premium/legal-trust" alt="" priority style={{width:'100%',height:'100%'}} /></Reveal>
    </View>
    <View style={styles.frame}>
      <View style={styles.rail}>
        <View style={styles.railInner}>
          {l.isStacked?<SatinControl variant="secondary" tone="silver" accessibilityRole="button" accessibilityState={{expanded:indexOpen}} onPress={()=>setIndexOpen(v=>!v)} style={styles.indexTrigger}><View style={styles.indexTriggerCopy}><FontAwesome6 name="list-ul" size={17} color={t.brand} aria-hidden/><Text style={styles.railHeading}>In this document</Text><Text style={styles.indexCount}>{sections.length} sections</Text></View><FontAwesome6 name={indexOpen?'chevron-up':'chevron-down'} size={14} color={t.brand} aria-hidden/></SatinControl>:<><SectionLabel>DOCUMENT INDEX</SectionLabel><Text style={styles.railHeading}>In this document</Text></>}
          {!l.isStacked||indexOpen?<View accessibilityLabel="Document sections" style={styles.indexList}>{index}</View>:null}
          {sidebarCard&&!l.isStacked?<View style={styles.railCard}>{sidebarCard}</View>:null}
        </View>
      </View>
      <View style={styles.body}><View style={styles.sections}>{children}</View></View>
    </View>
    {aside||sidebarCard&&l.isStacked?<View style={styles.resources}>{sidebarCard&&l.isStacked?<View style={styles.resourceCell}>{sidebarCard}</View>:null}{aside?<View style={styles.resourceCell}>{aside}</View>:null}</View>:null}
    <View style={styles.related}><SectionLabel>RELATED POLICIES</SectionLabel><Heading level={2} style={type.h3}>The details, connected.</Heading><View style={styles.relatedLinks}>{POLICIES.map(policy=><Link key={policy.href} href={policy.href as never} asChild><SatinControl variant="secondary" tone="silver" accessibilityRole="link" style={styles.policyLink}><Text style={styles.policyText}>{policy.title}</Text><FontAwesome6 name="arrow-up-right-from-square" size={12} color={t.brand} aria-hidden/></SatinControl></Link>)}</View></View>
  </View></LegalSections.Provider>;
}

/* ------------------------------------------------------------------ */
/* pieces                                                              */
/* ------------------------------------------------------------------ */

export function LegalSection({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: React.ReactNode;
}) {
  const styles = useDocStyles();
  const type = useTypeScale();
  const sections = useContext(LegalSections);
  const id = sections[number - 1]?.id;
  return (
    <View nativeID={id} style={styles.anchor}><Reveal style={styles.section} distance={14}>
      <View style={styles.sectionHead}>
        <View style={styles.sectionNumber}>
          <Text style={styles.sectionNumberText}>{number}</Text>
        </View>
        <Heading level={2} style={[type.h3, styles.sectionTitle]}>
          {title}
        </Heading>
      </View>
      <View style={styles.sectionBody}>{children}</View>
    </Reveal></View>
  );
}

export function LegalText({ children }: { children: React.ReactNode }) {
  const styles = useDocStyles();
  const type = useTypeScale();
  return <Text style={[type.body, styles.paragraph]}>{children}</Text>;
}

export function LegalBullets({ items }: { items: readonly (string | [string, string])[] }) {
  const styles = useDocStyles();
  const type = useTypeScale();
  const t = useTokens();
  return (
    <View style={styles.bullets}>
      {items.map((item) => {
        const [lead, rest] = Array.isArray(item) ? item : [null, item];
        const key = Array.isArray(item) ? item[0] : item;
        return (
          <View key={key} style={styles.bulletRow}>
            <View style={styles.bulletDot}>
              <FontAwesome6 name="circle-check" size={13} color={t.brand}  aria-hidden={true}/>
            </View>
            <Text style={[type.body, styles.paragraph, styles.bulletText]}>
              {lead ? <Text style={styles.bulletLead}>{lead} </Text> : null}
              {rest}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

export function LegalCallout({ children, icon = 'circle-info' }: { children: React.ReactNode; icon?: string }) {
  const styles = useDocStyles();
  const type = useTypeScale();
  const t = useTokens();
  return (
    <View style={styles.callout}>
      <FontAwesome6 name={icon as never} size={15} color={t.brand}  aria-hidden={true}/>
      <Text style={[type.bodySm, styles.calloutText]}>{children}</Text>
    </View>
  );
}

export function LegalContactCard({
  name,
  email,
  detail,
}: {
  name: string;
  email: string;
  detail?: string;
}) {
  const styles = useDocStyles();
  const type = useTypeScale();
  const t = useTokens();
  return (
    <View style={styles.contactCard}>
      <View style={styles.contactIcon}>
        <FontAwesome6 name="envelope" size={17} color={t.brand}  aria-hidden={true}/>
      </View>
      <View style={styles.contactCopy}>
        <Text style={[type.h4, styles.contactName]}>{name}</Text>
        {/* Expo Router Slot requires a flattened child style; arrays become invalid DOM numeric keys. */}
        <Link href={`mailto:${email}` as never} asChild><Text accessibilityRole="link" style={StyleSheet.flatten([type.bodySm, styles.contactEmail])}>{email}</Text></Link>
        {detail ? <Text style={[type.body, styles.paragraph]}>{detail}</Text> : null}
      </View>
    </View>
  );
}

export function AsideCard({
  icon,
  title,
  children,
  linkLabel,
  tone = 'brand',
}: {
  icon: string;
  title: string;
  children: React.ReactNode;
  linkLabel?: string;
  tone?: 'brand' | 'violet' | 'orange';
}) {
  const styles = useDocStyles();
  const type = useTypeScale();
  const t = useTokens();
  const accent = tone === 'violet' ? t.violet : tone === 'orange' ? t.orange : t.brand;
  return (
    <View style={styles.asideCard}>
      <View style={[styles.asideIcon, { backgroundColor: t.brandSoft }]}>
        <FontAwesome6 name={icon as never} size={17} color={accent}  aria-hidden={true}/>
      </View>
      <Text style={[type.h4, styles.asideTitle]}>{title}</Text>
      <View style={styles.asideBody}>{children}</View>
      {/* A linkLabel without a supported href is deliberately not rendered as an action. */}
    </View>
  );
}

export function AsideChecklist({ items }: { items: readonly string[] }) {
  const styles = useDocStyles();
  const type = useTypeScale();
  const t = useTokens();
  return (
    <View style={styles.checklist}>
      {items.map((item) => (
        <View key={item} style={styles.checkRow}>
          <FontAwesome6 name="circle-check" size={14} color={t.brand}  aria-hidden={true}/>
          <Text style={[type.bodySm, styles.checkText]}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* styles                                                              */
/* ------------------------------------------------------------------ */

function useDocStyles() {
  const t = useTokens();
  const l = useLayout();
  const type = useTypeScale();
  return useMemo(() => createStyles(t, l, type), [t, l, type]);
}

function createStyles(t: ThemeTokens, l: Layout, type: TypeScale) {
  const p=premiumTokens(t),stacked=l.isStacked;
  const sticky=Platform.OS==='web'?({position:'sticky',top:110} as unknown as ViewStyle):{};
  return StyleSheet.create({
    shell:{paddingTop:l.isPhone?24:40,gap:l.isPhone?36:64},
    hero:{position:'relative',overflow:'hidden',flexDirection:stacked?'column':'row',alignItems:'center',gap:stacked?12:28,borderWidth:1,borderColor:p.line,borderRadius:l.isPhone?26:36,padding:l.isPhone?24:40,backgroundColor:hexToRgba(t.surfaceRaised,.62)},
    heroAtmosphere:{position:'absolute',inset:0},heroCopy:{flexGrow:1,flexShrink:1,flexBasis:stacked?'auto':0,minWidth:0,width:stacked?'100%':undefined,gap:18},heroArt:{width:stacked?'100%':'33%',height:l.isPhone?190:stacked?220:300,flexShrink:0},title:{maxWidth:830,...(l.isPhone?{fontSize:32,lineHeight:39,letterSpacing:-0.8}:{})},updatedRow:{flexDirection:'row',alignItems:'center',gap:9},updated:{color:t.textMuted},intro:{maxWidth:760},
    frame:{flexDirection:stacked?'column':'row',alignItems:'flex-start',gap:stacked?28:54},rail:{width:stacked?'100%':230,flexShrink:0,...(!stacked?sticky:{})},railInner:{gap:12},railHeading:{...type.h4,color:t.text},railRow:{minHeight:44,flexDirection:'row',alignItems:'center',gap:12},railLink:{...type.caption,color:t.textMuted,flexGrow:1,flexShrink:1,minWidth:0,lineHeight:21},railLinkActive:{color:accentText(t.brand,t),fontWeight:'700'},indexNumber:{...type.micro,color:t.textSubtle,width:20,flexShrink:0},railCard:{marginTop:20},indexList:{gap:0},indexTrigger:{minHeight:56,padding:14,flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12},indexTriggerCopy:{flexDirection:'row',alignItems:'center',gap:10,flexWrap:'wrap',flexShrink:1},indexCount:{...type.caption,color:t.textMuted},
    body:{flexGrow:1,flexShrink:1,flexBasis:stacked?'auto':0,minWidth:0,width:stacked?'100%':undefined,maxWidth:800},sections:{gap:l.isPhone?38:48},anchor:Platform.OS==='web'?({scrollMarginTop:120} as unknown as ViewStyle):{},section:{gap:18,paddingBottom:l.isPhone?28:36,borderBottomWidth:1,borderColor:t.border},sectionHead:{flexDirection:'row',alignItems:'flex-start',gap:14},sectionNumber:{width:32,height:32,flexShrink:0,borderRadius:10,backgroundColor:p.soft,alignItems:'center',justifyContent:'center'},sectionNumberText:{...type.caption,color:accentText(t.brand,t),fontWeight:'700'},sectionTitle:{flexGrow:1,flexShrink:1,minWidth:0},sectionBody:{paddingLeft:0,gap:16},paragraph:{color:t.textMuted,maxWidth:760,lineHeight:l.isPhone?28:30},
    bullets:{gap:14},bulletRow:{flexDirection:'row',alignItems:'flex-start',gap:12},bulletDot:{paddingTop:7,flexShrink:0},bulletText:{flexGrow:1,flexShrink:1,flexBasis:'auto',minWidth:0},bulletLead:{color:t.text,fontWeight:'700'},
    callout:{flexDirection:'row',alignItems:'flex-start',gap:12,padding:l.isPhone?18:22,borderRadius:18,borderWidth:1,borderColor:p.line,backgroundColor:p.soft},calloutText:{flexGrow:1,flexShrink:1,flexBasis:'auto',minWidth:0,color:t.textMuted,lineHeight:25},
    contactCard:{flexDirection:'row',alignItems:'flex-start',gap:14,padding:20,borderRadius:20,backgroundColor:hexToRgba(t.surfaceRaised,.65),borderWidth:1,borderColor:p.line},contactIcon:{width:44,height:44,flexShrink:0,borderRadius:13,backgroundColor:p.soft,alignItems:'center',justifyContent:'center'},contactCopy:{flexGrow:1,flexShrink:1,flexBasis:'auto',minWidth:0,gap:6},contactName:{},contactEmail:{color:accentText(t.brand,t),fontWeight:'700'},
    resources:{paddingTop:8,flexDirection:stacked?'column':'row',gap:20},resourceCell:{flexGrow:1,flexShrink:1,flexBasis:stacked?'auto':0,minWidth:0,gap:18},asideCard:{borderTopWidth:1,borderColor:t.border,paddingVertical:24,gap:14},asideIcon:{width:46,height:46,borderRadius:14,alignItems:'center',justifyContent:'center'},asideTitle:{},asideBody:{gap:12},checklist:{gap:12},checkRow:{flexDirection:'row',alignItems:'flex-start',gap:10},checkText:{flexGrow:1,flexShrink:1,flexBasis:'auto',minWidth:0,color:t.textMuted,lineHeight:25},
    related:{borderTopWidth:1,borderColor:t.border,paddingTop:30,gap:16},relatedLinks:{flexDirection:'row',flexWrap:'wrap',gap:10},policyLink:{minHeight:46,paddingVertical:12,paddingHorizontal:16,flexDirection:'row',alignItems:'center',gap:12},policyText:{...type.bodySm,color:t.text,fontWeight:'600'},
  });
}
