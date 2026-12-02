// Design tokens: A's paper, cards and stamps + B's italic condensed heads, stripes and slanted buttons.
import { Platform, TextStyle } from 'react-native';

/** Which look to build: 'brand' (default), 'calm' or 'apple' (EXPO_PUBLIC_LOOK). */
export const LOOK = process.env.EXPO_PUBLIC_LOOK || (process.env.EXPO_PUBLIC_CALM === '1' ? 'calm' : 'apple');
export const APPLE = LOOK === 'apple';
const BRAND = {
  paper: '#F4F4F1', card: '#FFFFFF', ink: '#17191C', sub: '#74787E', line: '#E4E3DE', red: '#CE3339',
  tile: '#EEEDE8', blush: '#FBEDEC', blushInk: '#8A2D30', ok: '#23784A', okBg: '#E9F4ED', faint: '#9EA1A6', outline: '#D6D4CD',
};
// greys chosen for contrast: sub #6C6C70 is 5.2:1 on white / 4.7:1 on #F2F2F7; faint #737378 is 4.7:1 on white
const APPLE_C = { ...BRAND, paper: '#F2F2F7', card: '#FFFFFF', ink: '#000000', sub: '#6C6C70', line: '#E5E5EA', tile: '#F2F2F7', faint: '#737378', outline: '#D1D1D6' };
export const C = APPLE ? APPLE_C : BRAND;

export const F = {
  head: 'BarlowCondensed-ExtraBoldItalic',
  headBold: 'BarlowCondensed-BoldItalic',
  num: 'BarlowCondensed-SemiBold',
  jp: 'ZenKakuGothicNew-Medium',
  jpBold: 'ZenKakuGothicNew-Bold',
  mincho: 'ShipporiMincho-ExtraBold',
};

export const FONT_FILES = {
  [F.head]: require('../../assets/fonts/BarlowCondensed-ExtraBoldItalic.ttf'),
  [F.headBold]: require('../../assets/fonts/BarlowCondensed-BoldItalic.ttf'),
  [F.num]: require('../../assets/fonts/BarlowCondensed-SemiBold.ttf'),
  [F.jp]: require('../../assets/fonts/ZenKakuGothicNew-Medium.ttf'),
  [F.jpBold]: require('../../assets/fonts/ZenKakuGothicNew-Bold.ttf'),
  [F.mincho]: require('../../assets/fonts/ShipporiMincho-ExtraBold.ttf'),
};

/** Italic condensed heading (B). Chinese text falls back to the system font automatically. */
/** Calm look (trial): upright headings in sentence case, no slanted shapes. Build with EXPO_PUBLIC_CALM=1. */
export const CALM = LOOK !== 'brand';
/** A slant, or none in the calm look. */
export const sk = (deg: string) => (CALM ? [] : [{ skewX: deg }]);
/** The brand look's heading sizes mapped onto iOS text styles (Large Title 34 … Caption 1 12), never below 11 pt. */
const iosStyle = (size: number): TextStyle =>
  size >= 34 ? { fontSize: 34, lineHeight: 41, fontWeight: '700', letterSpacing: 0.4 }
  : size >= 26 ? { fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: 0.4 }
  : size >= 20 ? { fontSize: 22, lineHeight: 28, fontWeight: '700' }
  : size >= 17 ? { fontSize: 17, lineHeight: 22, fontWeight: '600' }
  : size >= 15 ? { fontSize: 15, lineHeight: 20, fontWeight: '600' }
  : size >= 13 ? { fontSize: 13, lineHeight: 18, fontWeight: '600' }
  : { fontSize: 12, lineHeight: 16, fontWeight: '600' };
/** The brand heading (italic condensed capitals), kept for the home banner in every look. */
export const brandHead = (size: number, color: string = C.ink, ls = 0.2): TextStyle => ({ fontFamily: F.head, fontSize: size, color, letterSpacing: ls, textTransform: 'uppercase', includeFontPadding: false });
export const head = (size: number, color: string = C.ink, ls = 0.2): TextStyle => APPLE
  ? { ...iosStyle(size), color, includeFontPadding: false }
  : CALM
  ? { fontFamily: F.jpBold, fontSize: Math.round(size * 0.78 * 10) / 10, color, letterSpacing: 0, includeFontPadding: false }
  : { fontFamily: F.head, fontSize: size, color, letterSpacing: ls, textTransform: 'uppercase', includeFontPadding: false };
export const body = (size = 14, weight: TextStyle['fontWeight'] = '400', color: string = C.ink): TextStyle => ({ fontSize: size, fontWeight: weight, color });
export const jp = (size = 10.5, color: string = C.sub, bold = false): TextStyle => APPLE ? { display: 'none' } : ({ fontFamily: bold ? F.jpBold : F.jp, fontSize: size, color, letterSpacing: 1 });

export const shadow = Platform.select({
  ios: { shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, shadowOffset: { width: 0, height: 1 } },
  android: { elevation: 2 },
  default: { boxShadow: '0 1px 3px rgba(0,0,0,.08)' } as any,
});
