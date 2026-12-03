import { EditorialHeroLayout, EditorialProductScene } from '@/components/public/editorial-page-scenes';
import { Reveal } from '@/components/public/motion';
import { useLayout } from '@/theme/use-responsive';
import { Link } from 'expo-router';
import { Text, View } from 'react-native';
import { ROUTES } from '@/components/public/nav';
import { PageShell } from '@/components/public/page-shell';
import { breadcrumbJsonLd } from '@/components/public/seo';
import { Heading, OpenSection, SectionLabel, useTypeScale } from '@/components/public/ui';
import { accentText } from '@/theme/tokens';
import { useTokens } from '@/theme/v5-theme-provider';

const PUBLIC_ENDPOINTS = [
  {
    title: 'API version and liveness',
    url: 'https://api.flowsmartly.com/health/live',
    description: 'Read the status and version reported by the FlowSmartly API.',
  },
  {
    title: 'Published FlowSmartly News',
    url: 'https://flowsmartly.com/_news/feed.json',
    description: 'Read the latest published newsroom items and their sources as JSON.',
  },
  {
    title: 'News sitemap',
    url: 'https://flowsmartly.com/_news/sitemap.xml',
    description: 'Discover the canonical URLs of published news articles.',
  },
] as const;

export default function ApiDocsPage() {
  const tokens = useTokens();
  const type = useTypeScale();
  const l = useLayout();
  const linkColor = accentText(tokens.brand, tokens);

  return (
    <PageShell
      title="FlowSmartly API documentation"
      description="Find the public FlowSmartly API endpoints and learn how authorized workspace integrations are managed."
      jsonLd={[
        breadcrumbJsonLd([
          { name: 'Home', path: ROUTES.home },
          { name: 'Resources', path: ROUTES.resources },
          { name: 'API documentation', path: ROUTES.apiDocs },
        ]),
      ]}>
      <OpenSection>
        <EditorialHeroLayout visual={<EditorialProductScene kind="developer" />}>
        <View style={{ gap: 20, minWidth: 0 }}>
          <SectionLabel>DEVELOPERS</SectionLabel>
          <Heading level={1} style={[type.display, { color: tokens.text }]}>
            FlowSmartly API documentation
          </Heading>
          <Text style={[type.body, { color: tokens.textMuted }]}>
            Use these read-only endpoints for public service and news information. Workspace
            operations require authentication and the appropriate permissions.
          </Text>
        </View>
        </EditorialHeroLayout>
      </OpenSection>

      <OpenSection>
        <View {...{dataSet:{editorialComposition:'endpoint-reference'}}} style={{ gap: 28 }}>
          <View style={{gap:12}}><SectionLabel>THE PUBLIC REFERENCE</SectionLabel><Heading level={2} style={[type.h2,{color:tokens.text}]}>Three endpoints. Clearly documented.</Heading><Text style={[type.body,{color:tokens.textMuted,maxWidth:720}]}>Read public information without granting access to a workspace. Each reference below opens the existing public destination.</Text></View>
          {PUBLIC_ENDPOINTS.map(({ title, url, description }, index) => (
            <Reveal key={url} delay={index * 45} distance={10}>
              <View style={{flexDirection:l.isPhone?'column':'row',gap:l.isPhone?18:32,borderTopWidth:1,borderColor:tokens.border,paddingTop:26,paddingBottom:20,alignItems:l.isPhone?'stretch':'center'}}>
                <View style={{flexGrow:1,flexShrink:1,flexBasis:l.isPhone?'auto':0,gap:12,minWidth:0}}>
                  <Text style={[type.caption,{color:tokens.textSubtle}]}>REFERENCE / {String(index+1).padStart(2,'0')}</Text>
                  <Heading level={3} style={[type.h3,{color:tokens.text}]}>{title}</Heading>
                  <Text style={[type.body,{color:tokens.textMuted}]}>{description}</Text>
                </View>
                <View style={{flexGrow:1,flexShrink:1,flexBasis:l.isPhone?'auto':0,gap:16,minWidth:0,padding:l.isPhone?18:24,borderRadius:18,borderWidth:1,borderColor:tokens.border,backgroundColor:tokens.surfaceRaised}}>
                  <Text style={[type.caption,{color:linkColor}]}>GET · READ ONLY</Text>
                  <Text selectable style={[type.bodySm,{color:tokens.text}]}>{url}</Text>
                  <Link href={url} style={[type.bodySm,{color:linkColor,minHeight:44,paddingVertical:12}]}>Open {title.toLowerCase()} ↗</Link>
                </View>
              </View>
            </Reveal>
          ))}
        </View>
      </OpenSection>

      <OpenSection>
        <View style={{ gap: 12, maxWidth: 780 }}>
          <Heading level={2} style={[type.h2, { color: tokens.text }]}>
            Connecting a workspace
          </Heading>
          <Text style={[type.body, { color: tokens.textMuted }]}>
            Open Connections after signing in to authorize a supported provider. Workspace
            permissions and approvals govern the work that can use the connection.
          </Text>
          <Link href={ROUTES.integrations} style={{ color: linkColor }}>
            View integrations
          </Link>
          <Link href={ROUTES.contact} style={{ color: linkColor }}>
            Ask about API access
          </Link>
        </View>
      </OpenSection>
    </PageShell>
  );
}
