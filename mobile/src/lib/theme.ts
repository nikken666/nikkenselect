// Design tokens: A's paper, cards and stamps + B's italic condensed heads, stripes and slanted buttons.
import { Platform, TextStyle } from 'react-native';

export const C = {
  paper: '#F4F4F1', card: '#FFFFFF', ink: '#17191C', sub: '#74787E', line: '#E4E3DE', red: '#CE3339',
  tile: '#EEEDE8', blush: '#FBEDEC', blushInk: '#8A2D30', ok: '#23784A', okBg: '#E9F4ED', faint: '#9EA1A6', outline: '#D6D4CD',
};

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
export const CALM = process.env.EXPO_PUBLIC_CALM === '1';
/** A slant, or none in the calm look. */
export const sk = (deg: string) => (CALM ? [] : [{ skewX: deg }]);
export const head = (size: number, color: string = C.ink, ls = 0.2): TextStyle => CALM
  ? { fontFamily: F.jpBold, fontSize: Math.round(size * 0.78 * 10) / 10, color, letterSpacing: 0, includeFontPadding: false }
  : { fontFamily: F.head, fontSize: size, color, letterSpacing: ls, textTransform: 'uppercase', includeFontPadding: false };
export const body = (size = 14, weight: TextStyle['fontWeight'] = '400', color: string = C.ink): TextStyle => ({ fontSize: size, fontWeight: weight, color });
export const jp = (size = 10.5, color: string = C.sub, bold = false): TextStyle => ({ fontFamily: bold ? F.jpBold : F.jp, fontSize: size, color, letterSpacing: 1 });

export const shadow = Platform.select({
  ios: { shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, shadowOffset: { width: 0, height: 1 } },
  android: { elevation: 2 },
  default: { boxShadow: '0 1px 3px rgba(0,0,0,.08)' } as any,
});
