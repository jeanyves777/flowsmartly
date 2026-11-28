import type { ComponentProps } from 'react';
import type ExpoIcon from '@expo/vector-icons/FontAwesome6';
import { Text } from 'react-native';
import glyphMap from '@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/FontAwesome6Free.json';
import availableStyles from '@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/FontAwesome6Free_meta.json';

const families = ['brands', 'regular', 'solid'] as const;
// Use Expo's names and style preference with the matching, CSS-loaded faces.
const members = {
  brands: new Set(availableStyles.brands),
  regular: new Set(availableStyles.regular),
  solid: new Set(availableStyles.solid),
};
const glyphs: Record<string, number> = glyphMap;

export default function FontAwesome({
  name, size = 12, color, style, children, solid, regular: _regular, brand, ...props
}: ComponentProps<typeof ExpoIcon>) {
  const requested = brand ? 'brands' : solid ? 'solid' : 'regular';
  const family = members[requested].has(name) ? requested : families.find((style) => members[style].has(name)) ?? 'regular';
  const codePoint = glyphs[name];

  return (
    <Text selectable={false} allowFontScaling={false} {...props} style={[{ fontSize: size, color }, style, {
      fontFamily: `V5MarketingIcon-${family}`,
      fontWeight: 'normal',
      fontStyle: 'normal',
    }]}>
      {typeof codePoint === 'number' ? String.fromCodePoint(codePoint) : '?'}{children}
    </Text>
  );
}
