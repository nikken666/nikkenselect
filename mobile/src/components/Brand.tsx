// Brand pieces: logo lockup, hanko stamp, vertical Japanese text, racing stripes, outline watermark, car line art.
import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, { Path, SvgXml } from 'react-native-svg';
import { LOGO_XML, LOGO_RATIO } from '../lib/logo';
import { NIKKEN_PATH, NIKKEN_W } from '../lib/watermark';
import { C, F, sk, CALM, APPLE } from '../lib/theme';
import { Icon } from './Icon';

export const Logo = ({ height = 36, ink = C.ink }: { height?: number; ink?: string }) =>
  <SvgXml xml={LOGO_XML.split('#15171A').join(ink)} height={height} width={height * LOGO_RATIO} />;

/** Round red seal (hanko) with 適合 = "fits". */
export function Hanko({ size = 60, label = 'FITS', text = '適合' }: { size?: number; label?: string; text?: string }) {
  if (APPLE) return <View style={{ width: size * 0.62, height: size * 0.62, borderRadius: size, backgroundColor: C.red, alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={size * 0.38} color="#fff" stroke={2.6} /></View>;
  return (
    <View style={[s.hanko, { width: size, height: size, borderRadius: size / 2, borderWidth: Math.max(1.5, size / 27) }]}>
      <Text style={{ fontFamily: F.mincho, fontSize: size * 0.28, color: C.red, letterSpacing: 1 }}>{text}</Text>
      {size >= 44 ? <Text style={{ fontFamily: F.headBold, fontSize: size * 0.14, color: C.red, letterSpacing: 1.2, marginTop: 1 }}>{label}</Text> : null}
    </View>
  );
}

/** Japanese vertical text (tategaki): columns read right to left. */
export function Vertical({ columns, size = 18, color = C.ink, font = F.mincho, gap = 3, style }: { columns: string[]; size?: number; color?: string; font?: string; gap?: number; style?: ViewStyle }) {
  if (APPLE) return null;
  return (
    <View style={[{ flexDirection: 'row-reverse', gap }, style]}>
      {columns.map((col, i) => (
        <View key={i} style={{ alignItems: 'center' }}>
          {[...col].map((ch, j) => <Text key={j} style={{ fontFamily: font, fontSize: size, lineHeight: size * 1.08, color, includeFontPadding: false }}>{ch}</Text>)}
        </View>
      ))}
    </View>
  );
}

/** Three slanted racing stripes (red, red, ink). */
export function Stripes({ style, height = 240, scale = 1 }: { style?: ViewStyle; height?: number; scale?: number }) {
  if (CALM) return null;
  const w = (x: number) => x * scale;
  return (
    <View pointerEvents="none" style={[{ position: 'absolute', width: w(140), height, transform: sk('-24deg') }, style]}>
      <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: w(40), backgroundColor: C.red }} />
      <View style={{ position: 'absolute', top: 0, bottom: 0, left: w(48), width: w(10), backgroundColor: C.red }} />
      <View style={{ position: 'absolute', top: 0, bottom: 0, left: w(66), width: w(4), backgroundColor: C.ink }} />
    </View>
  );
}

/** Big outlined NIKKEN wordmark used as a watermark behind product photos. */
export const Watermark = ({ width = 420, color = C.outline }: { width?: number; color?: string }) => APPLE ? null : (
  <Svg width={width} height={width * 100 / NIKKEN_W} viewBox={`0 0 ${NIKKEN_W} 100`}><Path d={NIKKEN_PATH} fill="none" stroke={color} strokeWidth={0.9} /></Svg>
);

/** Side view of a compact hatchback, line art. */
export const CarArt = ({ width = 128, color = C.ink }: { width?: number; color?: string }) => (
  <SvgXml width={width} height={width * 66 / 160} xml={`<svg viewBox="0 0 160 66" fill="none" stroke="${color}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">
    <path d="M8 50L7 41.5Q8 35.5 17 33.5L52 29.5Q62 20.5 76 15.8Q80 14.3 86 14.3H128Q136 14.3 141 19.3L149 29Q152 32 152 37V50H139.5A14.5 14.5 0 0 0 110.5 50H50.5A14.5 14.5 0 0 0 21.5 50Z"/>
    <path d="M58 29.6Q66 22.3 78.5 18H126Q132 18 136 22.4L141.6 29.6Z"/><path d="M89.5 18V47"/><path d="M78 35h6M122 35h6M9.5 39.2l7.5-2"/>
    <circle cx="36" cy="50" r="10.6"/><circle cx="36" cy="50" r="3.4"/><circle cx="125" cy="50" r="10.6"/><circle cx="125" cy="50" r="3.4"/></svg>`} />
);

const s = StyleSheet.create({
  hanko: { borderColor: C.red, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-10deg' }], backgroundColor: 'rgba(255,255,255,0.6)' },
});
