// Small shared UI: slanted buttons, section headers, segmented control, chips, money text, pressable feedback.
import React from 'react';
import { Platform, Pressable, PressableProps, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, F, head, jp, sk, CALM, APPLE, brandHead } from '../lib/theme';

export const tap = () => { if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {}); };
export const thud = () => { if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}); };

/** Pressable that dims slightly while pressed, like native buttons. */
export function Press({ style, children, ...p }: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> }) {
  return <Pressable {...p} style={({ pressed }) => [style, pressed && { opacity: 0.6 }]}>{children}</Pressable>;
}

/** Parallelogram button (B): the shape is slanted, the label stays upright. */
export function SkewButton({ label, onPress, color = C.red, height = 52, width, icon, disabled, textStyle, style, slant }:
  { slant?: boolean; label: string; onPress?: () => void; color?: string; height?: number; width?: number | `${number}%`; icon?: React.ReactNode; disabled?: boolean; textStyle?: TextStyle; style?: ViewStyle }) {
  return (
    <Pressable disabled={disabled} onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [{ height, width, opacity: disabled ? 0.45 : pressed ? 0.75 : 1 }, style]}>
      <View style={{ flex: 1, backgroundColor: color, borderRadius: slant ? 3 : APPLE ? 14 : CALM ? 12 : 3, transform: slant ? [{ skewX: '-12deg' }] : sk('-12deg'), marginHorizontal: slant || !CALM ? height * 0.11 : 4, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ transform: slant ? [{ skewX: '12deg' }] : sk('12deg'), flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {icon}
          <Text style={[(slant ? brandHead : head)(height >= 48 ? 18 : 14, '#fff', 1.2), textStyle]}>{label}</Text>
        </View>
      </View>
    </Pressable>
  );
}

/** Section title: red slanted bar + italic heading + small Japanese label. */
export function SectionHead({ title, jpLabel, action, onAction, style }: { title: string; jpLabel?: string; action?: string; onAction?: () => void; style?: ViewStyle }) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, style]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 }}>
        {APPLE ? null : <View style={{ width: 5, height: 18, backgroundColor: C.red, transform: sk('-20deg') }} />}
        <Text style={head(APPLE ? 27 : 21)} numberOfLines={1}>{title}</Text>
        {jpLabel ? <Text style={jp(10.5)}>{jpLabel}</Text> : null}
      </View>
      {action ? <Press onPress={onAction} hitSlop={10}><Text style={APPLE ? { fontSize: 15, color: C.red } : head(13.5, C.red, 1)}>{APPLE ? action : `${action} →`}</Text></Press> : null}
    </View>
  );
}

/** iOS-style segmented control (A) with italic labels (B). */
export function Segmented<T extends string>({ value, options, onChange, style }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; style?: ViewStyle }) {
  return (
    <View style={[{ flexDirection: 'row', backgroundColor: C.paper, borderRadius: 12, padding: 3 }, style]}>
      {options.map(o => {
        const on = o.value === value;
        return (
          <Pressable key={o.value} onPress={() => { tap(); onChange(o.value); }} accessibilityRole="button" accessibilityState={{ selected: on }}
            style={[{ flex: o.label.length > 6 ? 1.25 : 1, height: 38, borderRadius: 9, alignItems: 'center', justifyContent: 'center' }, on && s.segOn]}>
            <Text style={head(15, on ? C.ink : C.sub, 1)}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={() => { tap(); onPress(); }} style={[s.chip, on && s.chipOn]} accessibilityRole="button" accessibilityState={{ selected: on }}>
      <Text style={head(14, on ? '#fff' : C.sub, 0.8)}>{label}</Text>
    </Pressable>
  );
}

export const Money = ({ sen, size = 22, color = C.ink }: { sen: number; size?: number; color?: string }) => {
  const v = 'RM ' + (sen / 100).toLocaleString('en-MY', { minimumFractionDigits: sen % 100 ? 2 : 0, maximumFractionDigits: 2 });
  return <Text style={APPLE ? { fontSize: size * 0.82, fontWeight: '700', color, letterSpacing: -0.3, fontVariant: ['tabular-nums'] } : { fontFamily: CALM ? F.num : F.head, fontSize: size, color, letterSpacing: 0.2, includeFontPadding: false }}>{v}</Text>;
};

export const Card = ({ children, style }: { children: React.ReactNode; style?: ViewStyle | ViewStyle[] }) => <View style={[s.card, style as any]}>{children}</View>;

export const Divider = () => <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: C.line }} />;

const s = StyleSheet.create({
  segOn: { backgroundColor: '#fff', ...Platform.select({ ios: { shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 3, shadowOffset: { width: 0, height: 1 } }, android: { elevation: 2 }, default: { boxShadow: '0 1px 3px rgba(0,0,0,.12)' } as any }) },
  chip: { height: 34, paddingHorizontal: 14, borderRadius: 17, borderWidth: 1, borderColor: C.line, backgroundColor: C.card, justifyContent: 'center' },
  chipOn: { backgroundColor: C.ink, borderColor: C.ink },
  card: APPLE ? { backgroundColor: C.card, borderRadius: 14 } : { backgroundColor: C.card, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth * 2, borderColor: C.line },
});
