import { useMemo, type ReactNode } from 'react';
import { View, StyleSheet, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import FontAwesome6 from './font-awesome';
import { FONT_SANS, useTypeScale } from './ui';
import { useTokens } from '@/theme/v5-theme-provider';
import { useLayout } from '@/theme/use-responsive';
import { premiumTokens, hexToRgba } from '@/theme/tokens';

/** Home's editorial scale extends the public UI authority; every new scene uses it. */
export function usePremiumDesign() {
  const t = useTokens();
  const l = useLayout();
  const ty = useTypeScale();
  const p = premiumTokens(t);
  const s = useMemo(
    () =>
      StyleSheet.create({
        section: {
          paddingHorizontal: l.gutter + (l.isPhone ? 8 : 34),
          paddingVertical: l.isPhone ? 76 : 112,
          gap: l.isPhone ? 32 : 48,
        },
        row: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
        },
        between: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 20,
          flexWrap: 'wrap',
        },
        split: {
          flexDirection: l.isStacked ? 'column' : 'row',
          gap: l.isPhone ? 30 : 50,
          alignItems: 'center',
        },
        copy: {
          flexGrow: 1,
          flexShrink: 1,
          flexBasis: l.isStacked ? 'auto' : 0,
          minWidth: 0,
          gap: 26,
          width: l.isStacked ? '100%' : undefined,
        },
        label: {
          ...ty.caption,
          fontSize: 12,
          letterSpacing: 2,
          fontWeight: '700',
          color: p.accent,
          textTransform: 'uppercase',
        },
        display: {
          fontFamily: FONT_SANS,
          fontWeight: '800',
          fontSize: l.isPhone ? 58 : l.isTablet ? 78 : 106,
          lineHeight: l.isPhone ? 61 : l.isTablet ? 84 : 110,
          letterSpacing: l.isPhone ? -3.2 : -5.5,
          color: t.text,
        },
        h2: {
          fontFamily: FONT_SANS,
          fontWeight: '800',
          fontSize: l.isPhone ? 44 : l.isTablet ? 60 : 76,
          lineHeight: l.isPhone ? 49 : l.isTablet ? 66 : 82,
          letterSpacing: l.isPhone ? -2 : -3.6,
          color: t.text,
          maxWidth: 1050,
        },
        h3: {
          fontFamily: FONT_SANS,
          fontWeight: '700',
          fontSize: l.isPhone ? 30 : 38,
          lineHeight: l.isPhone ? 36 : 45,
          letterSpacing: -1.3,
          color: t.text,
        },
        body: {
          ...ty.body,
          fontSize: l.isPhone ? 18 : 21,
          lineHeight: l.isPhone ? 29 : 34,
          color: t.textMuted,
          maxWidth: 670,
        },
        small: {
          ...ty.bodySm,
          fontSize: 16,
          lineHeight: 25,
          color: t.textMuted,
        },
        caption: { ...ty.caption, color: t.textMuted },
        text: { ...ty.bodySm, color: t.text, fontWeight: '600' },
        light: { color: t.textOnScrim },
        glass: {
          borderRadius: 24,
          borderWidth: 1,
          borderColor: p.line,
          backgroundColor: p.glass,
          boxShadow: `0 18px 60px ${p.shadow}`,
        } as ViewStyle,
        pill: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 9,
          borderRadius: 50,
          paddingHorizontal: 16,
          paddingVertical: 10,
          backgroundColor: p.soft,
          borderWidth: 1,
          borderColor: p.line,
          alignSelf: 'flex-start',
        },
        roundButton: {
          width: 50,
          height: 50,
          borderRadius: 25,
          borderWidth: 1,
          borderColor: p.line,
          backgroundColor: t.surfaceRaised,
          alignItems: 'center',
          justifyContent: 'center',
        },
        portraitCard: {
          width: l.isPhone
            ? Math.min(l.width - 52, 420)
            : l.isTablet
              ? 450
              : 500,
          borderRadius: 32,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: p.line,
          backgroundColor: t.surfaceRaised,
        },
        note: {
          ...ty.caption,
          fontSize: 12,
          lineHeight: 19,
          color: t.textMuted,
        },
        orb: {
          width: 46,
          height: 46,
          borderRadius: 23,
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: `0 0 30px ${hexToRgba(t.violet, 0.28)}`,
        } as ViewStyle,
        link: {
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          minHeight: 48,
          gap: 12,
          fontFamily: FONT_SANS,
          fontSize: 16,
          fontWeight: '700',
          color: p.accent,
        } as never,
      }),
    [t, l, ty, p],
  );
  return { t, l, p, ty, s };
}
export function PremiumIcon({
  name,
  size = 20,
  color,
}: {
  name: string;
  size?: number;
  color?: string;
}) {
  const t = useTokens();
  return (
    <FontAwesome6
      name={name as never}
      size={size}
      color={color ?? premiumTokens(t).accent}
      aria-hidden
    />
  );
}
export function AgentOrb({ large = false }: { large?: boolean }) {
  const { s, p } = usePremiumDesign();
  return (
    <LinearGradient
      testID="premium-orb"
      colors={[p.blue, p.violet]}
      style={[s.orb, large && { width: 64, height: 64, borderRadius: 32 }]}
    >
      <PremiumIcon
        name="wand-magic-sparkles"
        size={large ? 25 : 20}
        color={p.buttonInk}
      />
    </LinearGradient>
  );
}
/** Adapted from Magic UI BorderBeam (MIT). The mask/beam approach uses the
 * existing web motion layer, with a native gradient fallback; see THIRD-PARTY-NOTICES. */
export function GradientFrame({
  children,
  style,
  testID,
}: {
  children: ReactNode;
  style?: ViewStyle;
  testID?: string;
}) {
  const { p } = usePremiumDesign();
  return (
    <View
      testID={testID ?? 'premium-gradient-frame'}
      style={[
        {
          padding: 2,
          borderRadius: 36,
          backgroundColor: p.blue,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      <View
        testID="premium-border-beam"
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
}
