/** Route-owned product storytelling. Facts are supplied by the existing route authorities. */
import { useState, type ReactNode } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { CampaignProductScene, CreativeProductPreview, OrchestrationProductScene } from './home-product-scenes';
import { BusinessOSDemo } from './business-os-demo';
import { CapabilityGroupsSection } from './business-os-sections';
import { Reveal, usePublicMotionPaused, useReducedMotion } from './motion';
import { BrandLogo } from './brand-logo';
import { Media } from './media';
import { usePremiumDesign } from './premium-primitives';
import { Heading, OpenSection, SatinControl, PrimaryButton, SecondaryButton, ButtonRow } from './ui';
import FontAwesome6 from './font-awesome';
import { ROUTES } from './nav';
import { AUTH, goToRegister, contactHref } from '@/lib/destinations';
import { hexToRgba } from '@/theme/tokens';
import { PUBLIC_BILLING_PLANS } from '@/content/public-billing-plans';
type Fact = {
    title?: string;
    name?: string;
    body?: string;
    blurb?: string;
    data?: string;
    icon?: string;
    href?: string;
    bullets?: readonly string[];
};
type Kind = 'social' | 'email' | 'ads' | 'creative' | 'agent' | 'analytics' | 'product' | 'integrations';
const EDITORIAL: Record<Kind, {
    label: string;
    title: string;
    body: string;
    heading: string;
    detail: string;
    stages: string[];
}> = {
    social: { label: 'SOCIAL MEDIA', title: 'A presence worth showing up for.', body: 'Bring your content, connected channels and publishing reviews into one coordinated workspace.', heading: 'One idea. A considered campaign.', detail: 'Prepare the creative, adapt your message and review the next move before anything goes live.', stages: ['Prepare the creative', 'Adapt for each channel', 'Review and approve', 'Publish through connections'] },
    email: { label: 'EMAIL + SMS', title: 'The right message. A more personal connection.', body: 'Prepare email and SMS campaigns around your audience, channel consent and business context.', heading: 'From a message to a meaningful moment.', detail: 'Explore how a prepared campaign comes together. Consent, sending setup and quiet hours remain part of the process.', stages: ['Choose your audience', 'Prepare your message', 'Review consent and delivery', 'Approve your campaign'] },
    ads: { label: 'ADVERTISING', title: 'Give your next campaign a clearer direction.', body: 'Bring campaign drafts, creative and budget review together before using a connected advertising platform.', heading: 'Creative to campaign. Without the disconnect.', detail: 'Preview a coordinated campaign, then review provider eligibility, settings and spend before publishing.', stages: ['Set the campaign goal', 'Prepare creative variants', 'Review audience and budget', 'Approve the launch'] },
    creative: { label: 'CREATIVE STUDIOS', title: 'Your imagination. With room to move.', body: 'Create and refine images, video, film and voice assets with your brand context, editable drafts and workspace review.', heading: 'A studio for every part of the story.', detail: 'Move between formats. Compare sample outputs, explore a new direction and keep the work ready for review.', stages: ['Bring your brand context', 'Choose a format', 'Create editable drafts', 'Review the finished direction'] },
    agent: { label: 'FLOWAGENT', title: 'Your next move, prepared.', body: 'Turn business context into a coordinated next step. FlowAgent helps prepare work while you stay in control of approvals.', heading: 'Intelligence with a clear next step.', detail: 'A goal becomes a sequence of prepared actions. Review what is proposed before supported work executes.', stages: ['Understand the context', 'Prepare the next move', 'Review and approve', 'Verify the outcome'] },
    analytics: { label: 'BUSINESS ANALYTICS', title: 'See the signals. Understand your next move.', body: 'Explore workspace activity and the channel reports available for your connected business.', heading: 'A connected view. With the detail behind it.', detail: 'Metrics depend on the records and provider reports available to your workspace. Compare measurements within the same channel and time period.', stages: ['Choose your period', 'Read channel signals', 'Open the detailed report', 'Review your next action'] },
    product: { label: 'THE FLOWSMARTLY PLATFORM', title: 'One business. A world of possibility.', body: 'Bring creativity, campaigns, customer communication and business operations into one AI-powered operating system.', heading: 'More than separate tools. A connected experience.', detail: 'Explore how your business capabilities can work together, with a clear review before the next move.', stages: ['Notice an opportunity', 'Prepare the work', 'Approve the next move', 'Execute and verify'] },
    integrations: { label: 'CONNECTED PLATFORMS', title: 'Your business, better connected.', body: 'Explore the tools and platforms that connect customer data, campaigns and conversations to FlowSmartly.', heading: 'Keep your stack. Connect the work.', detail: 'Browse the existing integration directory. Availability and setup depend on the platform and your workspace.', stages: ['Find your platform', 'Review the connection', 'Configure your workspace', 'Coordinate the next move'] },
};
function Scene({ kind }: {
    kind: Kind;
}) {
    const [channel, setChannel] = useState(kind === 'email' ? 'Email' : kind === 'ads' ? 'Ads' : 'Social');
    const [studio, setStudio] = useState('image');
    const motionPaused = usePublicMotionPaused();
    const reduced = useReducedMotion();
    const paused = motionPaused || reduced;
    const { s, t } = usePremiumDesign();
    if (kind === 'analytics' || kind === 'product')
        return <BusinessOSDemo />;
    if (kind === 'agent' || kind === 'integrations')
        return <OrchestrationProductScene />;
    if (kind === 'creative')
        return <View style={{ gap: 18 }}><View style={s.row}>{['image', 'video', 'film', 'voice'].map((item) => <SatinControl key={item} variant="tab" tone={item === 'voice' ? 'champagne' : 'lavender'} selected={studio === item} onPress={() => setStudio(item)} accessibilityRole="button" aria-pressed={studio === item} style={{ paddingHorizontal: 18, paddingVertical: 12 }}><Text style={[s.text, { color: t.text, textTransform: 'capitalize' }]}>{item} Studio</Text></SatinControl>)}</View><CreativeProductPreview kind={studio} art={studio === 'image' ? 'creative-bloom' : studio === 'video' ? 'video-velocity' : 'film-gateway'} paused={paused}/></View>;
    return <CampaignProductScene channel={channel} onChannel={setChannel}/>;
}
function Journey({ stages }: {
    stages: string[];
}) {
    const [selected, setSelected] = useState(0);
    const { s, t, p, l } = usePremiumDesign();
    return <View style={{ gap: 24 }}><ScrollView horizontal focusable tabIndex={0} accessibilityLabel="Workflow stages, scroll horizontally" showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingBottom: 8 }}>{stages.map((stage, i) => <SatinControl key={stage} variant="node" tone={i % 2 ? 'lavender' : 'turquoise'} selected={selected === i} onPress={() => setSelected(i)} accessibilityRole="button" aria-pressed={selected === i} style={{ padding: 18, width: l.isPhone ? 210 : 245, gap: 14 }}><Text style={[s.label, { color: p.accent }]}>0{i + 1}</Text><Text style={[s.text, { color: t.text }]}>{stage}</Text><FontAwesome6 name={selected === i ? 'circle-check' : 'arrow-right'} size={20} color={selected === i ? t.green : t.textMuted}/></SatinControl>)}</ScrollView><Text accessibilityLiveRegion="polite" style={s.small}>{stages[selected]} · Illustrative coordination. Nothing is sent, published or charged in this preview.</Text></View>;
}
/** Intrinsic vertical sizing matters here: a zero flex basis collapses mobile copy. */
function PlatformFactCollection({ kind, facts }: { kind: Kind; facts: readonly Fact[] }) {
  const { s, l, t, p } = usePremiumDesign();
  const router = useRouter();
  return <OpenSection><View testID="platform-capability-facts" style={{ gap: 24, minWidth: 0 }}>
    <Heading level={2} style={s.h2}>{kind === 'product' ? 'The platform, in your hands.' : kind === 'analytics' ? 'Follow the signal to the source.' : 'Made for the way you work.'}</Heading>
    {facts.map((fact, index) => {
      const color = index % 3 === 0 ? t.brand : index % 3 === 1 ? t.violet : t.orange;
      return <Reveal key={`${fact.title ?? fact.name}-${index}`} distance={14}>
        <View testID={`platform-capability-fact-${index}`} style={{ paddingVertical: l.isPhone ? 26 : 34, borderBottomWidth: 1, borderBottomColor: p.line, flexDirection: l.isPhone ? 'column' : 'row', gap: l.isPhone ? 18 : 28, alignItems: l.isPhone ? 'stretch' : 'flex-start', minWidth: 0 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: l.isPhone ? 'space-between' : 'flex-start', gap: 16, flexShrink: 0 }}>
            <View style={{ width: 48, height: 48, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: hexToRgba(color, .10) }}>
              <FontAwesome6 name={fact.icon ?? 'wand-magic-sparkles'} size={22} color={color}/>
            </View>
            <Text style={[s.label, { color: t.textMuted }]}>{String(index + 1).padStart(2, '0')}</Text>
          </View>
          <View style={{ flexGrow: l.isPhone ? 0 : 1, flexShrink: l.isPhone ? 0 : 1, flexBasis: l.isPhone ? 'auto' : 0, width: l.isPhone ? '100%' : undefined, minWidth: 0, gap: 14 }}>
            <Heading level={3} style={s.h3}>{fact.title ?? fact.name}</Heading>
            <Text style={s.body}>{fact.body ?? fact.blurb ?? fact.data}</Text>
            {fact.bullets?.map((bullet) => <Text key={bullet} style={s.small}>— {bullet}</Text>)}
            {fact.href && <SecondaryButton label={`Explore ${fact.title ?? fact.name}`} onPress={() => router.push(fact.href as never)}/>}
          </View>
        </View>
      </Reveal>;
    })}
  </View></OpenSection>;
}

export function PlatformNarrative({ kind, facts = [], children }: {
    kind: Kind;
    facts?: readonly Fact[];
    children?: ReactNode;
}) {
    const copy = EDITORIAL[kind];
    const { s, l, t, p } = usePremiumDesign();
    const router = useRouter();
    return <>
    <OpenSection><Reveal style={{ gap: 28, paddingVertical: l.isPhone ? 32 : 66 }}><Text style={s.label}>{copy.label}</Text><Heading level={1} style={[s.display, { fontSize: l.isPhone ? 52 : l.isTablet ? 72 : 92, lineHeight: l.isPhone ? 57 : l.isTablet ? 78 : 99, maxWidth: 1100 }]}>{copy.title}</Heading><Text style={s.body}>{copy.body}</Text><ButtonRow><PrimaryButton label="Start with FlowSmartly" onPress={goToRegister}/><SecondaryButton label={kind === 'social' || kind === 'email' || kind === 'ads' ? "Request a demo" : "Explore pricing"} onPress={() => router.push((kind === 'social' || kind === 'email' || kind === 'ads' ? contactHref('demo') : ROUTES.pricing) as never)}/></ButtonRow></Reveal></OpenSection>
    <OpenSection><Reveal style={{ gap: 28, width: '100%', minWidth: 0 }} distance={20}><Scene kind={kind}/></Reveal></OpenSection>
    <OpenSection><View style={{ gap: 30, paddingVertical: l.isPhone ? 48 : 80 }}><Text style={s.label}>THE CONNECTED EXPERIENCE</Text><Heading level={2} style={s.h2}>{copy.heading}</Heading><Text style={s.body}>{copy.detail}</Text><Journey stages={copy.stages}/></View></OpenSection>
    {facts.length > 0 && <PlatformFactCollection kind={kind} facts={facts} />}
    {kind === 'product' && <CapabilityGroupsSection />}
    {children}
    <OpenSection><Reveal style={{ paddingVertical: l.isPhone ? 60 : 100, gap: 26, borderTopWidth: 1, borderTopColor: p.line }}><Text style={s.label}>YOUR NEXT CHAPTER</Text><Heading level={2} style={s.h2}>Bring your next move to life.</Heading><Text style={s.body}>Explore FlowSmartly with one workspace and a clear review before supported actions run.</Text><ButtonRow><PrimaryButton label="Create your account" onPress={goToRegister}/><SecondaryButton label="Talk to our team" onPress={() => router.push(contactHref('sales') as never)}/></ButtonRow></Reveal></OpenSection>
  </>;
}
export function StudioTemplateShelf({ templates }: {
    templates: readonly {
        title: string;
        industry: string;
        media: string;
        alt: string;
    }[];
}) {
    const { s, t, p, l } = usePremiumDesign();
    const [industry, setIndustry] = useState('All');
    const industries = ['All', ...new Set(templates.map((item) => item.industry))];
    return <OpenSection><View style={{ gap: 24, paddingVertical: 50 }}><Text style={s.label}>A STARTING POINT, NOT A LIMIT</Text><Heading level={2} style={s.h2}>Find your creative direction.</Heading><ScrollView horizontal focusable tabIndex={0} accessibilityLabel="Creative industries, scroll horizontally" showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 9 }}>{industries.map((item) => <SatinControl key={item} variant="tab" selected={industry === item} onPress={() => setIndustry(item)} accessibilityRole="button" aria-pressed={industry === item} style={{ paddingVertical: 12, paddingHorizontal: 18 }}><Text style={s.text}>{item}</Text></SatinControl>)}</ScrollView><ScrollView horizontal focusable tabIndex={0} accessibilityLabel="Creative template examples, scroll horizontally" showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 22, paddingBottom: 18 }}>{templates.filter((item) => industry === 'All' || item.industry === industry).map((item) => <View key={item.title} style={{ width: l.isPhone ? 270 : 355, gap: 14 }}><View style={{ borderRadius: 26, overflow: 'hidden', borderWidth: 1, borderColor: p.line }}><Media name={item.media} alt={item.alt} style={{ width: '100%', height: l.isPhone ? 270 : 340 }} contentFit="cover"/></View><Text style={s.label}>{item.industry}</Text><Text style={[s.h3, { fontSize: 26, lineHeight: 32, color: t.text }]}>{item.title}</Text></View>)}</ScrollView><Text style={s.caption}>Illustrative creative examples. Generation requires a signed-in workspace and a governed credit quote.</Text></View></OpenSection>;
}
export function IntegrationExplorer({ items }: {
    items: readonly {
        brand: string;
        name: string;
        body: string;
        category: string;
    }[];
}) {
    const { s, t, p, l } = usePremiumDesign();
    const router = useRouter();
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState('All');
    const [tool, setTool] = useState('');
    const categories = ['All', ...new Set(items.map((item) => item.category))];
    const results = items.filter((item) => (category === 'All' || item.category === category) && `${item.name} ${item.body}`.toLowerCase().includes(query.toLowerCase()));
    const request = () => router.push(contactHref('sales', tool.trim() ? { tool: tool.trim() } : undefined) as never);
    return <OpenSection><View style={{ gap: 26, paddingVertical: 50 }}><Heading level={2} style={s.h2}>Find your connection.</Heading><TextInput value={query} onChangeText={setQuery} accessibilityLabel="Search integrations" placeholder="Search platforms and tools" placeholderTextColor={t.textMuted} style={{ color: t.text, fontSize: 18, minHeight: 58, borderRadius: 18, borderWidth: 1, borderColor: p.line, backgroundColor: p.glass, paddingHorizontal: 20 }}/><ScrollView horizontal focusable tabIndex={0} accessibilityLabel="Integration categories, scroll horizontally" showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>{categories.map((item) => <SatinControl key={item} variant="tab" selected={category === item} onPress={() => setCategory(item)} accessibilityRole="button" aria-pressed={category === item} style={{ paddingVertical: 12, paddingHorizontal: 18 }}><Text style={s.text}>{item}</Text></SatinControl>)}</ScrollView><Text style={s.caption} accessibilityLiveRegion="polite">{results.length} integrations</Text><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 24 }}>{results.map((item) => <View key={item.name} style={{ width: l.isPhone ? '100%' : '46%', minWidth: 0, paddingVertical: 22, borderBottomWidth: 1, borderBottomColor: p.line, gap: 14 }}><BrandLogo name={item.brand} size={34}/><Text style={s.h3}>{item.name}</Text><Text style={s.small}>{item.body}</Text><Text style={s.label}>{item.category}</Text></View>)}</View>{!results.length && <Text style={s.body}>No matching integrations. Try another search or tell our team what you need.</Text>}<View style={[s.glass, { padding: l.isPhone ? 24 : 40, marginTop: 32, gap: 20 }]}><Text style={s.label}>WHAT WOULD YOU LIKE TO CONNECT?</Text><Heading level={2} style={s.h3}>Make room for your tools.</Heading><Text style={s.small}>Share the tool you need with our team. This opens the existing sales contact flow.</Text><TextInput value={tool} onChangeText={setTool} onSubmitEditing={request} accessibilityLabel="The tool you would like connected" placeholder="Your platform or tool" placeholderTextColor={t.textMuted} style={{ color: t.text, borderColor: p.line, borderWidth: 1, borderRadius: 14, minHeight: 54, paddingHorizontal: 16, fontSize: 17 }}/><PrimaryButton label="Request an integration" onPress={request}/></View></View></OpenSection>;
}
export function PremiumPricing({ faq, compare, usage }: {
    faq: readonly {
        q: string;
        a: string;
    }[];
    compare: readonly {
        label: string;
        values: readonly (string | boolean)[];
    }[];
    usage: readonly { title: string; rate: string; note: string; icon: string }[];
}) {
    const { s, t, p, l } = usePremiumDesign();
    const [annual, setAnnual] = useState(false);
    const [open, setOpen] = useState<string | null>(faq[0]?.q ?? null);
    const router = useRouter();
    return <>
    <OpenSection><View style={{ paddingVertical: l.isPhone ? 40 : 80, gap: 26 }}><Text style={s.label}>ONE PLATFORM. ONE CREDIT BALANCE.</Text><Heading level={1} style={s.display}>A little start.<Text style={{ color: t.violet }}> A bigger possibility.</Text></Heading><Text style={s.body}>All plans share platform access. Personal and Business add a monthly included-credit allowance. Available actions show a governed credit quote before they run.</Text><View style={s.row}>{['Monthly', 'Annual'].map((label, index) => <SatinControl key={label} variant="tab" tone="silver" selected={annual === Boolean(index)} onPress={() => setAnnual(Boolean(index))} accessibilityRole="button" aria-pressed={annual === Boolean(index)} style={{ paddingVertical: 14, paddingHorizontal: 25 }}><Text style={s.text}>{label}</Text></SatinControl>)}</View><View style={{ flexDirection: l.isStacked ? 'column' : 'row', gap: 22, alignItems: 'stretch' }}>{PUBLIC_BILLING_PLANS.map((plan, index) => <Reveal key={plan.id} style={[s.glass, { flexGrow: 1, flexShrink: 1, flexBasis: l.isStacked ? 'auto' : 0, minWidth: 0, padding: l.isPhone ? 26 : 34, gap: 22, backgroundColor: hexToRgba(index === 1 ? t.violet : index === 2 ? t.orange : t.brand, .06) }]} delay={index * 70}><View style={s.between}><Text style={s.h3}>{plan.name}</Text><FontAwesome6 name={plan.icon} size={24} color={index === 1 ? t.violet : index === 2 ? t.orange : t.brand}/></View>{plan.badge && <Text style={s.label}>{plan.badge}</Text>}<Text style={s.small}>{plan.blurb}</Text><Text style={[s.h2, { fontSize: 58, lineHeight: 66 }]}>{plan.price === 0 ? 'Free' : `$${annual ? plan.yearlyPrice / 12 : plan.price}`}<Text style={s.small}>{plan.price === 0 ? '' : '/mo'}</Text></Text><Text style={s.caption}>{plan.price === 0 ? 'No monthly subscription charge' : annual ? `$${plan.yearlyPrice} billed yearly · $${plan.yearlyPrice / 12}/mo equivalent` : 'Billed monthly — cancel anytime'}</Text><Text style={[s.text, { fontSize: 19, color: t.text }]}>{plan.credits}</Text><View style={{ gap: 13 }}>{plan.features.map((feature) => <Text key={feature} style={s.small}>✓ {feature}</Text>)}</View><View style={{ marginTop: 'auto', paddingTop: 12 }}><PrimaryButton label="Create account" trackId={`pricing.plan.${plan.id}`} webHref={AUTH.register} onPress={goToRegister} full/></View></Reveal>)}</View><Text style={s.small}>Purchased credits carry over. Included credits reset monthly. Usage is quoted in credits before supported actions run.</Text></View></OpenSection>
    <OpenSection><View style={{ gap: 28, paddingVertical: 50 }}><Text style={s.label}>PLATFORM ACCESS, WITHOUT THE PUZZLE</Text><Heading level={2} style={s.h2}>Compare the details.</Heading>{compare.map((row) => <View key={row.label} style={{ borderBottomWidth: 1, borderBottomColor: p.line, paddingVertical: 18, gap: 14 }}><Text style={s.text}>{row.label}</Text><View style={{ flexDirection: 'row', gap: 12 }}>{row.values.map((value, index) => <View key={index} style={{ flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0, gap: 8 }}><Text style={s.caption}>{PUBLIC_BILLING_PLANS[index]?.name}</Text><Text style={s.small}>{typeof value === 'boolean' ? value ? 'Included' : '—' : value}</Text></View>)}</View></View>)}</View></OpenSection>
    <OpenSection><View style={{ gap: 24, paddingVertical: 50 }}><Heading level={2} style={s.h2}>Know before you spend.</Heading><Text style={s.body}>One shared credit balance. Review the quote for the work you are about to run, then decide whether to continue.</Text>{usage.map((item, i) => <View key={i} style={{ paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: p.line, gap: 12 }}><Text style={s.h3}>{item.title}</Text><Text style={[s.text, { color: t.brand }]}>{item.rate}</Text><Text style={s.small}>{item.note}</Text></View>)}</View></OpenSection>
    <OpenSection><View style={[s.glass, { padding: l.isPhone ? 28 : 48, gap: 24, marginVertical: 40 }]}><Text style={s.label}>CUSTOM AUTOMATION</Text><Heading level={2} style={s.h2}>A workflow of your own.</Heading><Text style={s.body}>Custom automation projects are scoped around your workflows, integrations and implementation needs. We work with you one-to-one to design and build FlowAgent skills specifically for your operation. Scoped per project, not per month.</Text><ButtonRow><PrimaryButton label="Request a custom demo" trackId="pricing.custom.demo" onPress={() => router.push(contactHref('custom-automation') as never)}/><SecondaryButton label="How custom automation works" onPress={() => router.push(ROUTES.customAutomation as never)}/></ButtonRow></View></OpenSection>
    <OpenSection><View style={{ paddingVertical: 60, gap: 24 }}><Heading level={2} style={s.h2}>A few good questions.</Heading>{faq.map((item) => <View key={item.q} style={{ borderBottomWidth: 1, borderBottomColor: p.line, paddingBottom: 18 }}><SatinControl variant="navigation" tone="clear" onPress={() => setOpen(open === item.q ? null : item.q)} accessibilityRole="button" accessibilityState={{ expanded: open === item.q }} style={{ paddingVertical: 18, gap: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}><Text style={[s.text, { flexShrink: 1, fontSize: 21, lineHeight: 29 }]}>{item.q}</Text><FontAwesome6 name={open === item.q ? 'minus' : 'plus'} size={18} color={t.brand}/></SatinControl>{open === item.q && <Text style={[s.body, { paddingVertical: 12 }]}>{item.a}</Text>}</View>)}</View></OpenSection>
  </>;
}

export type PlatformChapter = {
  label: string;
  title: string;
  body: string;
  kind: 'gallery' | 'timeline' | 'conversation' | 'signals' | 'canvas';
  items: readonly { title: string; body?: string; media?: string; alt?: string; brand?: string; value?: string }[];
  notes?: readonly string[];
};
/** Specific product chapters preserve route facts while replacing the old workspace layout. */
export function PlatformContentChapters({ chapters }: { chapters: readonly PlatformChapter[] }) {
  const { s, t, p, l } = usePremiumDesign();
  return <>{chapters.map((chapter, chapterIndex) => <OpenSection key={chapter.title}><View style={{ gap: 30, paddingVertical: l.isPhone ? 36 : 60 }}><Reveal style={{ gap: 20 }}><Text style={s.label}>{chapter.label}</Text><Heading level={2} style={s.h2}>{chapter.title}</Heading><Text style={s.body}>{chapter.body}</Text></Reveal>
    {chapter.kind === 'gallery' ? <ScrollView horizontal focusable tabIndex={0} accessibilityLabel={`${chapter.title}, scroll horizontally`} showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 22, paddingBottom: 14 }}>{chapter.items.map((item) => <Reveal key={item.title} style={{ width: l.isPhone ? 275 : 380, gap: 15 }}><View style={{ borderRadius: 26, borderWidth: 1, borderColor: p.line, overflow: 'hidden' }}>{item.media && <Media name={item.media} alt={item.alt ?? item.title} contentFit="cover" style={{ width: '100%', height: l.isPhone ? 310 : 390 }} />}</View>{item.brand && <BrandLogo name={item.brand} size={24} />}<Text style={s.h3}>{item.title}</Text><Text style={s.small}>{item.body}</Text></Reveal>)}</ScrollView> : chapter.kind === 'conversation' ? <View style={{ gap: 14, padding: l.isPhone ? 20 : 32, borderRadius: 28, backgroundColor: p.soft, borderWidth: 1, borderColor: p.line }}>{chapter.items.map((item, index) => <Reveal key={item.title} delay={index * 45} style={{ flexDirection: 'row', gap: 16, paddingVertical: 20, borderBottomWidth: index < chapter.items.length - 1 ? 1 : 0, borderBottomColor: p.line }}>{item.media && <Media name={item.media} alt={item.alt ?? 'Sample customer avatar'} style={{ width: 48, height: 48, borderRadius: 24 }} />}<View style={{ flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0, gap: 9 }}><View style={s.between}><Text style={s.text}>{item.title}</Text>{item.brand && <BrandLogo name={item.brand} size={21} />}</View><Text style={s.small}>{item.body}</Text></View></Reveal>)}</View> : chapter.kind === 'timeline' ? <ScrollView horizontal focusable tabIndex={0} accessibilityLabel={`${chapter.title}, scroll horizontally`} showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 0, paddingBottom: 14 }}>{chapter.items.map((item, index) => <Reveal key={item.title} delay={index * 50} style={{ width: l.isPhone ? 265 : 310, paddingRight: 26, gap: 18 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ width: 44, height: 44, borderRadius: 22, borderColor: p.line, borderWidth: 1, backgroundColor: p.glass, alignItems: 'center', justifyContent: 'center' }}><Text style={[s.text, { color: index % 2 ? t.violet : t.brand }]}>{index + 1}</Text></View><View style={{ height: 1, flexGrow: 1, backgroundColor: p.line }} /><FontAwesome6 name="arrow-right" size={14} color={t.textMuted} /></View><Text style={s.h3}>{item.title}</Text><Text style={s.small}>{item.body}</Text></Reveal>)}</ScrollView> : chapter.kind === 'signals' ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>{chapter.items.map((item, index) => <Reveal key={item.title} delay={index * 45} style={{ width: l.isPhone ? '100%' : '46%', paddingVertical: 24, gap: 14, borderBottomWidth: 1, borderBottomColor: p.line }}><Text style={s.label}>{item.title}</Text>{item.value && <Text style={[s.h2, { fontSize: l.isPhone ? 48 : 62, lineHeight: l.isPhone ? 54 : 68, color: index % 3 === 0 ? t.brand : index % 3 === 1 ? t.violet : t.orange }]}>{item.value}</Text>}<Text style={s.body}>{item.body}</Text></Reveal>)}</View> : <View style={{ padding: l.isPhone ? 24 : 40, borderRadius: 28, backgroundColor: hexToRgba(chapterIndex % 2 ? t.violet : t.brand, .05), borderWidth: 1, borderColor: p.line, gap: 0 }}>{chapter.items.map((item, index) => <Reveal key={item.title} delay={index * 40} style={{ gap: 14, paddingVertical: 26, borderBottomWidth: index < chapter.items.length - 1 ? 1 : 0, borderBottomColor: p.line }}><View style={s.between}><Text style={s.h3}>{item.title}</Text><FontAwesome6 name="circle-check" size={21} color={chapterIndex % 2 ? t.violet : t.brand} /></View><Text style={s.body}>{item.body}</Text></Reveal>)}</View>}
    {chapter.notes?.map((note) => <Text key={note} style={s.small}>{note}</Text>)}<Text style={s.caption}>Illustrative product preview · Sample content and measurements. No messages, campaigns or workflows run here.</Text>
  </View></OpenSection>)}</>;
}
