// All text in the app. `s` is one of Apple's text styles, so text follows the size the person set on the phone.
import React from 'react';
import { Platform, Text, type StyleProp, type TextProps, type TextStyle } from 'react-native';
import { TYPE, type, useTheme, type ColorName, type TypeName } from '../lib/theme';
import { rm } from '../lib/format';

type Props = Omit<TextProps, 'style'> & {
  /** text style */ s?: TypeName;
  /** colour role */ c?: ColorName;
  /** fixed colour, only on artwork */ color?: string;
  w?: '400' | '500' | '600' | '700';
  center?: boolean;
  /** cut after this many lines; ignored at very large text sizes, where text must stay readable */ lines?: number;
  /** figures of equal width */ num?: boolean;
  /** a heading for screen readers */ h?: boolean;
  style?: StyleProp<TextStyle>;
};

export function Txt({ s = 'body', c = 'label', color, w, center, lines, num, h, style, children, ...p }: Props) {
  const T = useTheme();
  return (
    <Text {...(Platform.OS === 'ios' ? { dynamicTypeRamp: TYPE[s][3] } : {})} {...(h ? { accessibilityRole: 'header' as const } : {})} numberOfLines={T.big ? undefined : lines} {...p}
      style={[type(s, w, p.allowFontScaling === false ? 1 : p.maxFontSizeMultiplier || undefined), { color: color || T.C[c] }, center && { textAlign: 'center' }, num && { fontVariant: ['tabular-nums'] }, style]}>{children}</Text>
  );
}

/** An amount in sen, shown in ringgit. */
export const Money = ({ sen, s = 'headline', c, w = '600', max, style }: { sen: number; s?: TypeName; c?: ColorName; w?: Props['w']; /** largest text size, as a factor */ max?: number; style?: StyleProp<TextStyle> }) =>
  <Txt s={s} c={c} w={w} num maxFontSizeMultiplier={max} style={style}>{rm(sen)}</Txt>;
