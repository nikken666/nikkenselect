// The material of floating controls (bars, round buttons over content). Never used for cards, rows or page backgrounds.
//   iPhone with iOS 26: Liquid Glass    older iPhone: system blur    Android: solid surface
// With Reduce Transparency it is solid; with Increase Contrast it gets an outline.
import React from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { BlurView } from 'expo-blur';
import { hairline, round, useTheme } from '../lib/theme';

export const LIQUID = Platform.OS === 'ios' && isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

export function Glass({ radius, style, children }: { radius: number; style?: StyleProp<ViewStyle>; children?: React.ReactNode }) {
  const T = useTheme();
  if (LIQUID && !T.opaque) return <GlassView glassEffectStyle="regular" style={[round(radius), style]}>{children}</GlassView>;
  const solid = T.opaque || Platform.OS !== 'ios';
  return (
    <View style={[round(radius), !T.dark && { boxShadow: T.hex.shadow }, solid && { backgroundColor: T.C.cell }, (T.contrast || T.dark || T.opaque) && { borderWidth: T.contrast ? 1 : hairline, borderColor: T.contrast ? T.hex.glassEdge : T.C.sep }, style]}>
      {solid ? null : <BlurView tint={T.dark ? 'systemThickMaterialDark' : 'systemThickMaterialLight'} intensity={100} style={[StyleSheet.absoluteFill, round(radius), { overflow: 'hidden' }]} />}
      {children}
    </View>
  );
}
