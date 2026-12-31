// The web version of the glass material: a blurred, lightly tinted surface with a bright edge.
// Solid with Reduce Transparency, outlined with Increase Contrast.
import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { round, useTheme } from '../lib/theme';

export const LIQUID = false;

export function Glass({ radius, style, children }: { radius: number; style?: StyleProp<ViewStyle>; children?: React.ReactNode }) {
  const { hex, opaque, contrast } = useTheme();
  const line = contrast ? `inset 0 0 0 1px ${hex.glassEdge}` : opaque ? `inset 0 0 0 0.5px ${hex.sep}` : `inset 0 0.5px 0 0 ${hex.glassEdge}, inset 0 0 0 0.5px ${hex.glassLine}`;
  const look = {
    backgroundColor: opaque ? hex.cell : hex.glass,
    boxShadow: hex.shadow === 'none' ? line : `${line}, ${hex.shadow}`,
    ...(opaque ? {} : { backdropFilter: 'blur(24px) saturate(1.5)', WebkitBackdropFilter: 'blur(24px) saturate(1.5)' }),
  };
  return <View style={[round(radius), look as ViewStyle, style]}>{children}</View>;
}
