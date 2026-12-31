// Brand artwork: logo, red seal, vertical Japanese, racing stripes, outlined wordmark, car drawing. Only for the home banner,
// the member card and the order stamp: controls and text use the system look.
import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path, SvgXml } from 'react-native-svg';
import { LOGO_RATIO, LOGO_XML } from '../lib/logo';
import { F, useTheme } from '../lib/theme';
import { NIKKEN_PATH, NIKKEN_W } from '../lib/watermark';

/** The red of the logo. Fixed: artwork does not change with light and dark. */
export const RED = '#CE3339';

export function Logo({ height = 28 }: { height?: number }) {
  const { hex } = useTheme();
  return <View accessible accessibilityRole="image" accessibilityLabel="Nikken Select"><SvgXml xml={LOGO_XML.split('#15171A').join(hex.label)} height={height} width={height * LOGO_RATIO} /></View>;
}

/** Round red seal (hanko) with 適合 = "fits". */
export function Hanko({ size = 60, label = 'FITS', text = '適合' }: { size?: number; label?: string; text?: string }) {
  const { C } = useTheme();
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" style={[s.hanko, { width: size, height: size, borderRadius: size / 2, borderWidth: Math.max(1.5, size / 27), borderColor: C.accent }]}>
      <Text allowFontScaling={false} style={{ fontFamily: F.mincho, fontSize: size * 0.28, color: C.accent, letterSpacing: 1 }}>{text}</Text>
      {size >= 44 ? <Text allowFontScaling={false} style={{ fontFamily: F.headBold, fontSize: size * 0.16, color: C.accent, letterSpacing: 1.2, marginTop: 1 }}>{label}</Text> : null}
    </View>
  );
}

/** Japanese vertical text (tategaki): columns read right to left. Decoration, so screen readers skip it. */
export function Vertical({ columns, size = 18, color, gap = 3, style }: { columns: string[]; size?: number; color: string; gap?: number; style?: StyleProp<ViewStyle> }) {
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" aria-hidden style={[{ flexDirection: 'row-reverse', gap }, style]}>
      {columns.map((col, i) => (
        <View key={i} style={{ alignItems: 'center' }}>
          {[...col].map((ch, j) => <Text key={j} allowFontScaling={false} style={{ fontFamily: F.mincho, fontSize: size, lineHeight: size * 1.08, color, includeFontPadding: false }}>{ch}</Text>)}
        </View>
      ))}
    </View>
  );
}

/** Three slanted racing stripes (red, red, ink). */
export function Stripes({ style, height = 240, scale = 1, ink }: { style?: StyleProp<ViewStyle>; height?: number; scale?: number; ink: string }) {
  const w = (x: number) => x * scale;
  return (
    <View pointerEvents="none" style={[{ position: 'absolute', width: w(140), height, transform: [{ skewX: '-24deg' }] }, style]}>
      <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: w(40), backgroundColor: RED }} />
      <View style={{ position: 'absolute', top: 0, bottom: 0, left: w(48), width: w(10), backgroundColor: RED }} />
      <View style={{ position: 'absolute', top: 0, bottom: 0, left: w(66), width: w(4), backgroundColor: ink }} />
    </View>
  );
}

/** Big outlined NIKKEN wordmark behind artwork. */
export const Watermark = ({ width = 420, color }: { width?: number; color: string }) => (
  <Svg width={width} height={width * 100 / NIKKEN_W} viewBox={`0 0 ${NIKKEN_W} 100`}><Path d={NIKKEN_PATH} fill="none" stroke={color} strokeWidth={0.9} /></Svg>
);

/** Side view of a compact hatchback, line art. */
export function CarArt({ width = 128 }: { width?: number }) {
  const { hex } = useTheme();
  return (
    <SvgXml width={width} height={width * 66 / 160} xml={`<svg viewBox="0 0 160 66" fill="none" stroke="${hex.label}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">
    <path d="M8 50L7 41.5Q8 35.5 17 33.5L52 29.5Q62 20.5 76 15.8Q80 14.3 86 14.3H128Q136 14.3 141 19.3L149 29Q152 32 152 37V50H139.5A14.5 14.5 0 0 0 110.5 50H50.5A14.5 14.5 0 0 0 21.5 50Z"/>
    <path d="M58 29.6Q66 22.3 78.5 18H126Q132 18 136 22.4L141.6 29.6Z"/><path d="M89.5 18V47"/><path d="M78 35h6M122 35h6M9.5 39.2l7.5-2"/>
    <circle cx="36" cy="50" r="10.6"/><circle cx="36" cy="50" r="3.4"/><circle cx="125" cy="50" r="10.6"/><circle cx="125" cy="50" r="3.4"/></svg>`} />
  );
}

const s = StyleSheet.create({ hanko: { alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-10deg' }] } });
