/** Company-page compositions: original artwork, real interface layers, no live operations. */
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import FontAwesome6 from './font-awesome';
import { ResponsiveArt } from './media';
import { Reveal } from './motion';
import { FONT_SANS, SatinControl, useTypeScale } from './ui';
import { hexToRgba, premiumTokens, type ThemeTokens } from '@/theme/tokens';
import { useLayout, type Layout } from '@/theme/use-responsive';
import { useTokens } from '@/theme/v5-theme-provider';

export type CompanySceneKind = 'about' | 'careers' | 'customers' | 'partners' | 'press' | 'security' | 'contact' | 'status';
const CONTENT = {
  about: { art:'premium/flowagent-orbit', icon:'wand-magic-sparkles', label:'THE CONNECTED BUSINESS', title:'One goal. A coordinated next move.', tabs:['Create','Connect','Review'], details:['Prepare the creative and campaign assets.','Bring channels and customer context together.','Keep approvals with the people responsible.'], accent:'electric' },
  careers: { art:'premium/film-gateway', icon:'pen-ruler', label:'CRAFT, WITH CONTEXT', title:'Build something worth putting to work.', tabs:['Listen','Build','Learn'], details:['Start with the work customers need to do.','Create a useful next version, together.','Use feedback to make the next decision.'], accent:'lavender' },
  customers: { art:'premium/commerce-glass', icon:'store', label:'ILLUSTRATIVE BUSINESS WORKFLOW', title:'From the first idea to the next customer.', tabs:['E-commerce','Local services','B2B teams'], details:['Prepare a collection and its launch campaign.','Connect an inquiry with its next follow-up.','Bring campaign work and customer context together.'], accent:'turquoise' },
  partners: { art:'premium/os-sidebar-sculpture', icon:'handshake', label:'A SHARED WAY FORWARD', title:'Bring your expertise. Build the connection.', tabs:['Agencies','Technology','Affiliates'], details:['Help clients coordinate their business work.','Explore how your product can fit the platform.','Introduce businesses to FlowSmartly.'], accent:'champagne' },
  press: { art:'premium/creative-bloom', icon:'newspaper', label:'THE FLOWSMARTLY PRESS DESK', title:'The story, with the right source material.', tabs:['Company facts','Brand assets','Media contact'], details:['Find the approved details you can quote.','Request the original marks and brand guidance.','Ask for context, interviews or source material.'], accent:'lavender' },
  security: { art:'premium/os-sidebar-sculpture', icon:'shield-halved', label:'TRUST IS PART OF THE WORK', title:'Clear boundaries. Deliberate decisions.', tabs:['Access','Review','Data'], details:['Understand workspace permissions and access.','Know which actions need a person’s approval.','Discuss data handling and required documentation.'], accent:'turquoise' },
  contact: { art:'premium/menu-character', icon:'comments', label:'LET’S FIND THE NEXT STEP', title:'Your context comes first.', tabs:['A question','A walkthrough','A connection'], details:['Tell us what you need to understand.','Share the work you want to explore.','We can help you find the right destination.'], accent:'electric' },
  status: { art:'premium/automation-orbit', icon:'headset', label:'SUPPORT DIRECTORY · NOT LIVE MONITORING', title:'Find the right place to ask.', tabs:['Workspace','Campaigns','Business tools'], details:['Help with sign-in, navigation and settings.','Help with creative work, email and SMS.','Help with calls, storefronts and listings.'], accent:'champagne' },
} as const;

/** All text and controls remain native components. Selection only changes the illustrative preview. */
export function CompanyPageScene({ kind, compact = false }: { kind: CompanySceneKind; compact?: boolean }) {
  const t=useTokens(),l=useLayout(),type=useTypeScale();
  const p=premiumTokens(t),content=CONTENT[kind];
  const [selected,setSelected]=useState(0);
  const styles=useMemo(()=>createStyles(t,l,compact),[t,l,compact]);
  const signal=p.signals[content.accent as keyof typeof p.signals];
  return <View testID={`company-scene-${kind}`} style={styles.scene}>
    <View style={styles.atmosphere}><ResponsiveArt name="premium/os-atmospheric-silk" alt="" priority={!compact} fit="cover" style={{width:'100%',height:'100%',opacity:t.ground==='dark'?.6:.28}}/></View>
    <View style={styles.topline}><View style={[styles.signal,{backgroundColor:hexToRgba(signal,.12),borderColor:hexToRgba(signal,.3)}]}><FontAwesome6 name={content.icon as never} size={17} color={signal} aria-hidden/></View><Text style={styles.eyebrow}>{content.label}</Text></View>
    <View testID="premium-floating-art" style={styles.art}><ResponsiveArt name={content.art} alt="" priority fit="contain" style={{width:'100%',height:'100%'}}/></View>
    <Reveal distance={10} style={styles.workspace}>
      <View style={styles.windowBar}><View style={styles.dots}><View style={[styles.dot,{backgroundColor:p.signals.coral}]}/><View style={[styles.dot,{backgroundColor:p.signals.champagne}]}/><View style={[styles.dot,{backgroundColor:p.signals.turquoise}]}/></View><Text style={styles.windowLabel}>{kind==='status'?'Support routes':'FlowSmartly · Illustration'}</Text></View>
      <Text style={[type.h3,styles.title]}>{content.title}</Text>
      <View style={styles.tabs}>{content.tabs.map((tab,i)=><SatinControl key={tab} tone={content.accent} variant="tab" selected={i===selected} accessibilityRole="button" onPress={()=>setSelected(i)} style={styles.tab}><Text style={[styles.tabText,{color:i===selected?t.text:t.textMuted}]}>{tab}</Text></SatinControl>)}</View>
      <View style={styles.preview}><View style={[styles.previewIcon,{backgroundColor:hexToRgba(signal,.13)}]}><FontAwesome6 name={selected===0?'layer-group':selected===1?'link':'circle-check'} size={22} color={signal} aria-hidden/></View><View style={styles.previewCopy}><Text style={styles.previewTitle}>{content.tabs[selected]}</Text><Text style={styles.previewText}>{content.details[selected]}</Text></View></View>
    </Reveal>
    <View style={styles.supporting}><View style={[styles.supportingMark,{backgroundColor:hexToRgba(p.signals.champagne,.13)}]}><FontAwesome6 name={kind==='status'?'circle-info':'user-check'} size={15} color={p.signalInk.champagne} aria-hidden/></View><View style={{flexShrink:1,minWidth:0}}><Text style={styles.supportingTitle}>{kind==='status'?'Availability is not reported here':'People stay in control'}</Text><Text style={styles.supportingText}>{kind==='status'?'Use the support and service links on this page.':'Context, review and the next decision belong together.'}</Text></View></View>
  </View>;
}

function createStyles(t:ThemeTokens,l:Layout,compact:boolean){
 const p=premiumTokens(t);const narrow=l.isPhone;
 return StyleSheet.create({
  scene:{position:'relative',width:'100%',paddingTop:compact?0:10,overflow:'hidden',borderRadius:narrow?24:30,backgroundColor:hexToRgba(t.surface,.38),borderWidth:1,borderColor:p.line},
  atmosphere:{position:'absolute',inset:0,opacity:.6},
  art:{position:'relative',width:'100%',height:compact?170:narrow?220:250,marginTop:62},
  topline:{position:'absolute',top:18,left:18,right:18,flexDirection:'row',gap:10,alignItems:'center'},
  signal:{width:38,height:38,borderWidth:1,borderRadius:12,alignItems:'center',justifyContent:'center'},
  eyebrow:{fontFamily:FONT_SANS,fontSize:11,lineHeight:17,letterSpacing:1.1,fontWeight:'700',color:t.textMuted,flexShrink:1},
  workspace:{position:'relative',marginLeft:narrow?16:24,marginRight:narrow?16:60,marginTop:-30,padding:narrow?16:22,gap:16,borderRadius:20,borderWidth:1,borderColor:p.line,backgroundColor:hexToRgba(t.surfaceRaised,.93),boxShadow:`0 20px 45px ${p.shadow}`},
  windowBar:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:10},dots:{flexDirection:'row',gap:5},dot:{width:6,height:6,borderRadius:3},windowLabel:{fontFamily:FONT_SANS,fontSize:11,color:t.textSubtle},
  title:{fontSize:narrow?22:26,lineHeight:narrow?28:33,letterSpacing:-.7},
  tabs:{flexDirection:'row',flexWrap:'wrap',gap:6},tab:{paddingHorizontal:10,paddingVertical:9,minHeight:44,justifyContent:'center'},tabText:{fontFamily:FONT_SANS,fontSize:14,fontWeight:'600'},
  preview:{flexDirection:'row',gap:12,alignItems:'center',paddingTop:4},previewIcon:{width:44,height:44,borderRadius:13,alignItems:'center',justifyContent:'center',flexShrink:0},previewCopy:{flexGrow:1,flexShrink:1,flexBasis:'auto',minWidth:0,gap:4},previewTitle:{fontFamily:FONT_SANS,fontSize:14,fontWeight:'700',color:t.text},previewText:{fontFamily:FONT_SANS,fontSize:14,lineHeight:21,color:t.textMuted},
  supporting:{position:'relative',marginLeft:narrow?34:70,marginRight:16,marginTop:14,marginBottom:18,padding:12,flexDirection:'row',alignItems:'center',gap:10,borderRadius:16,borderWidth:1,borderColor:p.line,backgroundColor:hexToRgba(t.surfaceRaised,.94),boxShadow:`0 8px 24px ${p.shadow}`},supportingMark:{width:34,height:34,borderRadius:10,alignItems:'center',justifyContent:'center',flexShrink:0},supportingTitle:{fontFamily:FONT_SANS,fontSize:13,fontWeight:'700',color:t.text},supportingText:{fontFamily:FONT_SANS,fontSize:12,lineHeight:18,color:t.textMuted},
 });
}
