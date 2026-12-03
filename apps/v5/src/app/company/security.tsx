import { useMemo } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import FontAwesome6 from '@/components/public/font-awesome';
import { CompanyPageScene } from '@/components/public/company-page-scenes';
import { Reveal } from '@/components/public/motion';
import { PageShell } from '@/components/public/page-shell';
import { ROUTES } from '@/components/public/nav';
import { breadcrumbJsonLd } from '@/components/public/seo';
import { Band, ButtonRow, Heading, OpenSection, PrimaryButton, SecondaryButton, SectionLabel, useTypeScale, type TypeScale } from '@/components/public/ui';
import { contactHref } from '@/lib/destinations';
import { hexToRgba, premiumTokens, type ThemeTokens } from '@/theme/tokens';
import { useTokens } from '@/theme/v5-theme-provider';
import { useLayout, type Layout } from '@/theme/use-responsive';

// These are review topics, not unverified certification or infrastructure claims.
const TOPICS = [
  { icon: 'user-lock', title: 'Access and identity', body: 'Discuss workspace permissions, identity requirements and who needs access before connecting your business tools.', tone: 'electric' },
  { icon: 'database', title: 'Data and processing', body: 'Review the data involved in your intended workflow, the providers involved and the applicable data protection documents.', tone: 'turquoise' },
  { icon: 'clipboard-check', title: 'Review and approval', body: 'Understand the approval boundaries of the capabilities you plan to use. Keep the people responsible for a business decision involved.', tone: 'lavender' },
  { icon: 'file-shield', title: 'Your security review', body: 'Share your security questionnaire and procurement requirements with the team so that current information can be confirmed.', tone: 'amber' },
] as const;
const DOCUMENTS = [
  { title: 'Privacy Policy', description: 'How information is collected and used.', route: ROUTES.privacy, icon: 'fingerprint' },
  { title: 'GDPR and data protection', description: 'Read the published data protection information.', route: ROUTES.gdpr, icon: 'scale-balanced' },
  { title: 'Security overview', description: 'Request current documentation for your review.', route: contactHref('security-overview'), icon: 'file-lines' },
];

export default function SecurityPage() {
  const t = useTokens(); const l = useLayout(); const type = useTypeScale(); const router = useRouter();
  const s = useMemo(() => styles(t, l, type), [t,l,type]); const p = premiumTokens(t);
  return <PageShell title="Security" description="Review FlowSmartly security and data protection information, request documentation, or contact the security team." jsonLd={[breadcrumbJsonLd([{name:'Home',path:ROUTES.home},{name:'Security',path:ROUTES.security}])]}>
    <OpenSection style={s.hero}>
      <Reveal style={s.heroCopy} distance={16}>
        <SectionLabel>TRUST & SECURITY</SectionLabel>
        <Heading level={1} style={type.display}>Your business deserves clear answers.</Heading>
        <Text style={type.body}>Understand the information, permissions and decisions involved in your workspace. Start with the published policies, or bring your requirements to the FlowSmartly team.</Text>
        <ButtonRow><PrimaryButton label="Request security overview" full={l.isPhone} trackId="security.hero.download-overview" onPress={()=>router.push(contactHref('security-overview') as never)} /><SecondaryButton label="Contact security" full={l.isPhone} onPress={()=>Linking.openURL('mailto:security@flowsmartly.com')} /></ButtonRow>
      </Reveal>
      <Reveal style={s.heroArt} distance={16} delay={90}><CompanyPageScene kind="security" /></Reveal>
    </OpenSection>
    <Band tone="surface">
      <View style={s.editorial}>
        <View style={s.sectionCopy}><SectionLabel>A DELIBERATE REVIEW</SectionLabel><Heading level={2} style={type.h2}>Trust starts with the details.</Heading><Text style={type.body}>Ask questions that reflect how your business will actually work. Confirm the current scope and availability of controls with the team before relying on them.</Text></View>
        <View style={s.topicList}>{TOPICS.map((item,index)=><Reveal key={item.title} distance={14} delay={index*60} style={s.topic}><View style={[s.icon,{backgroundColor:hexToRgba(p.signals[item.tone], 0.12)}]}><FontAwesome6 name={item.icon as never} size={23} color={p.signalInk[item.tone]} aria-hidden /></View><View style={s.topicCopy}><Heading level={3} style={type.h3}>{item.title}</Heading><Text style={type.bodySm}>{item.body}</Text></View></Reveal>)}</View>
      </View>
    </Band>
    <OpenSection>
      <SectionLabel>DOCUMENTS & ANSWERS</SectionLabel><Heading level={2} style={type.h2}>Go directly to the source.</Heading>
      <Text style={[type.body,s.intro]}>Published policies and a route to the team. Certification, audit reports, contractual terms and data residency options should be confirmed through current documentation; this page does not certify them.</Text>
      <View style={s.documents}>{DOCUMENTS.map((item,index)=><Reveal key={item.title} distance={14} delay={index*60} style={s.document}><FontAwesome6 name={item.icon as never} size={27} color={index===1?p.signalInk.lavender:p.signalInk.electric} aria-hidden /><Heading level={3} style={type.h3}>{item.title}</Heading><Text style={type.bodySm}>{item.description}</Text><SecondaryButton label={index===2?'Request documentation':'Read document'} onPress={()=>router.push(item.route as never)} /></Reveal>)}</View>
    </OpenSection>
    <Band tone="brand">
      <View style={s.report}><View style={s.reportCopy}><SectionLabel>RESPONSIBLE DISCLOSURE</SectionLabel><Heading level={2} style={type.h2}>Found a security issue?</Heading><Text style={type.body}>Send the steps to reproduce and relevant technical context to security@flowsmartly.com. Do not include customer data, credentials or other sensitive information in your initial message.</Text><Text style={type.bodySm}>For an account or service issue, use Contact support so the right team can help.</Text></View><View style={s.actions}><PrimaryButton label="Email the security team" icon="paper-plane" full={l.isPhone} trackId="security.report.email-team" onPress={()=>Linking.openURL('mailto:security@flowsmartly.com?subject=Vulnerability%20report')} /><SecondaryButton label="Contact support" full={l.isPhone} onPress={()=>router.push(contactHref('support') as never)} /></View></View>
    </Band>
  </PageShell>;
}
function styles(t:ThemeTokens,l:Layout,type:TypeScale){const stacked=l.isStacked;return StyleSheet.create({
  hero:{flexDirection:stacked?'column':'row',alignItems:stacked?'stretch':'center',gap:32,paddingTop:l.isPhone?24:40},heroCopy:{flexGrow:1,flexShrink:1,flexBasis:stacked?'auto':0,minWidth:0,gap:20},heroArt:{flexGrow:1,flexShrink:1,flexBasis:stacked?'auto':0,minWidth:0},
  editorial:{flexDirection:stacked?'column':'row',gap:stacked?28:64},sectionCopy:{flexGrow:1,flexShrink:1,flexBasis:stacked?'auto':0,gap:18,minWidth:0},topicList:{flexGrow:1.4,flexShrink:1,flexBasis:stacked?'auto':0,minWidth:0},topic:{flexDirection:'row',gap:18,paddingVertical:24,borderBottomWidth:1,borderColor:t.border},topicCopy:{flexGrow:1,flexShrink:1,flexBasis:0,minWidth:0,gap:10},icon:{width:54,height:54,borderRadius:16,alignItems:'center',justifyContent:'center'},intro:{maxWidth:850,marginTop:18},documents:{flexDirection:stacked?'column':'row',gap:18,marginTop:30},document:{flexGrow:1,flexShrink:1,flexBasis:stacked?'auto':0,minWidth:0,borderTopWidth:1,borderColor:t.border,paddingTop:24,gap:16},report:{flexDirection:stacked?'column':'row',alignItems:stacked?'stretch':'center',gap:32},reportCopy:{flexGrow:1,flexShrink:1,flexBasis:stacked?'auto':0,minWidth:0,gap:16},actions:{gap:12,minWidth:stacked?0:230},
});}
