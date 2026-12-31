// The design system in one place: colour roles, text styles, spacing, corners. It follows Apple's Human Interface
// Guidelines: system font and text styles, semantic colours, one 4-point spacing scale, continuous corners, and three layers
// (page → list groups → floating controls). Only floating controls use glass (components/Glass.tsx).
// Screens never write a colour, size or radius by hand: they use the parts in components/ and the names below.
import React, { createContext, useContext, useMemo } from 'react';
import { Platform, StyleSheet, useColorScheme, useWindowDimensions, type ColorValue, type TextStyle } from 'react-native';
import { PALETTES, paletteFor, type Palette } from './palette';
import { useSettings } from './settings';
import { systemColors } from './system';

export type ColorName = keyof Palette;
export type Theme = {
  /** cache key for makeStyles */ key: string;
  dark: boolean;
  /** Increase Contrast */ contrast: boolean;
  /** Reduce Transparency */ opaque: boolean;
  /** Reduce Motion */ still: boolean;
  /** text size set on the phone, 1 = standard */ scale: number;
  /** very large text: put things below each other instead of side by side */ big: boolean;
  /** colours for styles */ C: Record<ColorName, ColorValue>;
  /** the same colours as plain text, for SVG artwork */ hex: Palette;
};

/** Spacing scale (points). */
export const S = { xs: 4, s: 8, m: 12, l: 16, xl: 20, xxl: 24, xxxl: 32 } as const;
/** Corner radii. An inner corner = outer corner − the space between them, so nested shapes stay concentric. */
export const R = { group: 24, tile: 20, inner: 12, small: 8, full: 999 } as const;
/** Smallest touch target. */
export const TOUCH = 44;
/** iOS "continuous" corner; the web and Android ignore the hint. */
export const round = (r: number) => ({ borderRadius: r, borderCurve: 'continuous' as const });

/** Apple's text styles: size, line height, weight (default text size). */
export const TYPE = {
  large: [34, 41, '700', 'largeTitle'], title1: [28, 34, '700', 'title1'], title2: [22, 28, '700', 'title2'], title3: [20, 25, '600', 'title3'],
  headline: [17, 22, '600', 'headline'], body: [17, 22, '400', 'body'], callout: [16, 21, '400', 'callout'], subhead: [15, 20, '400', 'subheadline'],
  footnote: [13, 18, '400', 'footnote'], caption: [12, 16, '400', 'caption1'], caption2: [11, 13, '400', 'caption2'],
} as const;
export type TypeName = keyof typeof TYPE;

/** On the web, text follows the size set in the browser; the phone apps scale text themselves. */
const webScale = Platform.OS === 'web' && typeof document !== 'undefined' ? Math.max(0.8, parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1) : 1;
/** A text style for places that take a style instead of <Txt>, such as text fields. */
export const type = (s: TypeName, weight?: TextStyle['fontWeight']): TextStyle =>
  ({ fontSize: TYPE[s][0] * webScale, lineHeight: TYPE[s][1] * webScale, fontWeight: weight || TYPE[s][2] });

const build = (dark: boolean, contrast: boolean, opaque: boolean, still: boolean, scale: number, sheet: boolean): Theme => {
  const name = paletteFor(dark, contrast, sheet), hex = PALETTES[name];
  return { key: `${name}${scale >= 1.35 ? '+' : ''}`, dark, contrast, opaque, still, scale, big: scale >= 1.35, hex, C: systemColors ? { ...hex, ...systemColors } : hex };
};

const Ctx = createContext<Theme>(build(false, false, false, false, 1, false));
export const useTheme = () => useContext(Ctx);

/** Follows the phone's light / dark, contrast, transparency, motion and text size settings, live. */
export function LookProvider({ children }: { children: React.ReactNode }) {
  const dark = useColorScheme() === 'dark';
  const { contrast, opaque, still } = useSettings();
  const { fontScale } = useWindowDimensions();
  const scale = Platform.OS === 'web' ? webScale : fontScale;
  const T = useMemo(() => build(dark, contrast, opaque, still, scale, false), [dark, contrast, opaque, still, scale]);
  return <Ctx.Provider value={T}>{children}</Ctx.Provider>;
}

/** Colours inside a sheet: in dark mode everything sits one level higher. iPhone does this by itself. */
export function SheetLook({ children }: { children: React.ReactNode }) {
  const o = useTheme();
  const T = useMemo(() => (systemColors ? o : build(o.dark, o.contrast, o.opaque, o.still, o.scale, true)), [o]);
  return <Ctx.Provider value={T}>{children}</Ctx.Provider>;
}

/** Styles that depend on the look: `const useS = makeStyles(T => ({ … }))`, then `const s = useS()` in the component. */
export function makeStyles<N extends StyleSheet.NamedStyles<N>>(f: (T: Theme) => N) {
  const cache = new Map<string, N>();
  return (): N => {
    const T = useTheme();
    let s = cache.get(T.key);
    if (!s) { s = StyleSheet.create(f(T)) as N; cache.set(T.key, s); }
    return s;
  };
}

export const hairline = StyleSheet.hairlineWidth;

// ---- brand lettering: only in artwork (home banner, member card, order stamp), never in controls or body text ----
export const F = { head: 'BarlowCondensed-ExtraBoldItalic', headBold: 'BarlowCondensed-BoldItalic', mincho: 'ShipporiMincho-ExtraBold' };
export const FONT_FILES = {
  [F.head]: require('../../assets/fonts/BarlowCondensed-ExtraBoldItalic.ttf'),
  [F.headBold]: require('../../assets/fonts/BarlowCondensed-BoldItalic.ttf'),
  [F.mincho]: require('../../assets/fonts/ShipporiMincho-ExtraBold.ttf'),
};
/** Italic condensed capitals of the brand, for the home banner. */
export const brandHead = (size: number, color: string, ls = 0.2): TextStyle => ({ fontFamily: F.head, fontSize: size, color, letterSpacing: ls, textTransform: 'uppercase', includeFontPadding: false });
