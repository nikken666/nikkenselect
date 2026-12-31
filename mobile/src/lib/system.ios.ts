// iPhone: the neutral roles are Apple's own dynamic colours, and our roles are dynamic colours built from palette.ts.
// iOS then switches light / dark / Increase Contrast / raised sheets by itself, also in the native bars.
import { DynamicColorIOS, PlatformColor, type ColorValue } from 'react-native';
import { PALETTES, type Palette } from './palette';

const ours = (k: keyof Palette) => DynamicColorIOS({ light: PALETTES.light[k], dark: PALETTES.dark[k], highContrastLight: PALETTES.lightHigh[k], highContrastDark: PALETTES.darkHigh[k] });

export const systemColors: Partial<Record<keyof Palette, ColorValue>> | null = {
  bg: PlatformColor('systemGroupedBackground'), cell: PlatformColor('secondarySystemGroupedBackground'), inset: PlatformColor('tertiarySystemGroupedBackground'),
  fill: PlatformColor('tertiarySystemFill'), fill2: PlatformColor('secondarySystemFill'), sep: PlatformColor('separator'),
  label: PlatformColor('label'), label3: PlatformColor('tertiaryLabel'),
  // Apple's secondaryLabel is only about 3.4:1 on white; ours keeps small text at 4.5:1 or better
  label2: ours('label2'),
  photo: ours('photo'), photoIn: ours('photoIn'), seg: ours('seg'), onSeg: ours('onSeg'),
  accent: ours('accent'), accentFill: ours('accentFill'), accentSoft: ours('accentSoft'),
  ok: ours('ok'), okSoft: ours('okSoft'), warn: ours('warn'), warnSoft: ours('warnSoft'),
  inverse: ours('inverse'), onInverse: ours('onInverse'), card: ours('card'), edge: ours('edge'),
};
