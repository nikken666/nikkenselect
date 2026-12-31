// Shared controls and list parts. Three layers: the page, list groups on it (Group, Row, Field) and floating controls
// (Glass, used by Page and the tab bar). Groups never contain another card.
import React, { useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, TextInput, View, type PressableProps, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';
import { tap } from '../lib/feel';
import { useApp } from '../lib/store';
import { hairline, R, round, S, TOUCH, TYPE, type, useTheme, type ColorName } from '../lib/theme';
import { Icon, type IconName } from './Icon';
import { Money, Txt } from './Txt';

const WEB = Platform.OS === 'web';
/** a text field that can be focused from code */
export type InputRef = React.ComponentRef<typeof TextInput>;

/** Anything that can be tapped: dims while pressed. */
export function Press({ style, children, dim = 0.6, ...p }: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle>; dim?: number }) {
  return <Pressable accessibilityRole="button" {...p} style={({ pressed }) => [style, pressed && { opacity: dim }]}>{children}</Pressable>;
}

type ButtonProps = {
  label: string; onPress?: () => void;
  /** filled: the one main action of a view · gray: other actions · plain: text only */ kind?: 'filled' | 'gray' | 'plain';
  icon?: IconName; busy?: boolean; disabled?: boolean; /** 36 pt high instead of 50 */ small?: boolean; style?: StyleProp<ViewStyle>; a11y?: string; /** largest text size, as a factor */ max?: number;
};
/** Buttons of one kind have one size and one shape; the colour of the background shows which one matters most. */
export function Button({ label, onPress, kind = 'filled', icon, busy, disabled, small, style, a11y, max }: ButtonProps) {
  const T = useTheme();
  const white = kind === 'filled' ? '#FFFFFF' : undefined, c: ColorName = kind === 'plain' ? 'accent' : 'label';
  return (
    <Pressable onPress={onPress} disabled={disabled || busy} accessibilityRole="button" accessibilityLabel={a11y || label} accessibilityState={{ disabled: !!disabled, busy: !!busy }} hitSlop={small ? 4 : 0}
      style={({ pressed }) => [round(R.full), {
        minHeight: small ? 36 : 50, paddingHorizontal: small ? 14 : 20, paddingVertical: small ? 6 : 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: S.s,
        backgroundColor: kind === 'filled' ? T.C.accentFill : kind === 'gray' ? (pressed ? T.C.fill2 : T.C.fill) : 'transparent', opacity: disabled ? 0.4 : pressed && kind !== 'gray' ? 0.75 : 1,
      }, T.contrast && kind !== 'plain' && { borderWidth: 1, borderColor: T.C.edge }, style]}>
      {busy ? <ActivityIndicator size="small" color={white || T.C.label} /> : icon ? <Icon name={icon} size={small ? 16 : 19} color={white} c={c} w="semibold" /> : null}
      <Txt s={small ? 'subhead' : 'headline'} w="600" c={c} color={white} center maxFontSizeMultiplier={max} style={{ flexShrink: 1 }}>{label}</Txt>
    </Pressable>
  );
}

/** Round button with an icon, for actions inside content. */
export function IconButton({ icon, label, onPress, filled, size = 36 }: { icon: IconName; label: string; onPress: () => void; filled?: boolean; size?: number }) {
  const T = useTheme();
  return (
    <Press onPress={onPress} accessibilityLabel={label} hitSlop={(TOUCH - size) / 2 + 2} style={[round(R.full), { width: size, height: size, alignItems: 'center', justifyContent: 'center', backgroundColor: filled ? T.C.accentFill : T.C.fill }, T.contrast && { borderWidth: 1, borderColor: T.C.edge }]}>
      <Icon name={icon} size={size * 0.5} w="semibold" color={filled ? '#FFFFFF' : undefined} fixed />
    </Press>
  );
}

/** Heading of a content section, with an optional action. */
export function Section({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: S.s, marginTop: S.xxxl, marginBottom: S.m }}>
      <Txt s="title2" h style={{ flexShrink: 1 }}>{title}</Txt>
      {action ? <Press onPress={onAction} hitSlop={12} accessibilityLabel={`${action}: ${title}`}><Txt s="body" c="accent">{action}</Txt></Press> : null}
    </View>
  );
}

export const Line = ({ inset = 0 }: { inset?: number }) => { const T = useTheme(); return <View style={{ height: T.contrast ? 1 : hairline, backgroundColor: T.C.sep, marginLeft: inset }} />; };

/** A group of rows on one surface, with hairlines between the rows, a heading above and a note below. */
export function Group({ title, note, children, style }: { title?: string; note?: React.ReactNode; children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const T = useTheme();
  const rows = React.Children.toArray(children);
  const inset = (c: any) => c?.props?.inset ?? (c?.props?.icon ? S.l + 28 + S.m : S.l);
  return (
    <View style={[{ marginTop: S.xxl }, style]}>
      {title ? <Txt s="headline" c="label2" h style={{ marginHorizontal: S.l, marginBottom: S.s }}>{title}</Txt> : null}
      <View style={[round(R.group), { backgroundColor: T.C.cell, overflow: 'hidden' }, T.contrast && { borderWidth: 1, borderColor: T.C.edge }]}>
        {rows.map((c, i) => <React.Fragment key={i}>{i ? <Line inset={inset(c)} /> : null}{c}</React.Fragment>)}
      </View>
      {typeof note === 'string' ? <Txt s="footnote" c="label2" style={{ marginHorizontal: S.l, marginTop: S.s }}>{note}</Txt> : note || null}
    </View>
  );
}

type RowProps = {
  title: string; sub?: string; value?: string; icon?: IconName; iconC?: ColorName; right?: React.ReactNode; onPress?: () => void;
  /** arrow for rows that open another page (default when onPress is set) */ chevron?: boolean;
  /** choice row: shows a checkmark when true */ check?: boolean;
  /** expandable row: open or closed */ open?: boolean;
  danger?: boolean; bold?: boolean; label?: string; num?: boolean; selectable?: boolean; inset?: number; children?: React.ReactNode; /** opens a website or another app */ link?: boolean;
  /** cut the texts after this many lines */ lines?: number;
  /** a button beside the row that screen readers can reach on its own */ action?: React.ReactNode;
};
/** One line of a Group: icon, title with a second line, value, arrow or checkmark. */
export function Row({ title, sub, value, icon, iconC = 'label2', right, onPress, chevron, check, open, danger, bold, label, num, selectable, children, link, lines, action }: RowProps) {
  const T = useTheme();
  const choice = check !== undefined, arrow = chevron ?? (!!onPress && !choice && open === undefined && !right && !danger);
  const val = value ? <Txt s="body" c="label2" num={num} selectable={selectable} style={T.big ? undefined : { textAlign: 'right', flexShrink: 1 }}>{value}</Txt> : null;
  const over = !!icon && T.scale >= 1.9; // the icon goes above the text, so the text keeps the full width
  const sign = icon ? <View style={over ? undefined : { width: 28 * Math.min(T.scale, 1.6), alignItems: 'center' }}><Icon name={icon} size={22} c={danger ? 'accent' : iconC} /></View> : null;
  const body = (
    <>
      {over ? null : sign}
      <View style={{ flex: 1, gap: 2 }}>
        {over ? sign : null}
        <Txt s="body" w={bold ? '600' : undefined} c={danger ? 'accent' : 'label'} lines={lines}>{title}</Txt>
        {sub ? <Txt s="subhead" c="label2" lines={lines && lines + 1}>{sub}</Txt> : null}
        {T.big ? val : null}
        {T.big && right ? <View style={{ alignSelf: 'flex-start', marginTop: S.xs }}>{right}</View> : null}
        {children}
      </View>
      {T.big ? null : val}
      {right && !T.big ? <View>{right}</View> : null}
      {choice ? <View style={{ width: 22 }}>{check ? <Icon name="check" size={20} c="accent" w="bold" /> : null}</View> : null}
      {arrow || open !== undefined ? <View style={open ? { transform: [{ rotate: '180deg' }] } : undefined}><Icon name={open !== undefined ? 'chevD' : 'chevR'} size={15} c="label3" w="bold" /></View> : null}
    </>
  );
  const box: ViewStyle = { minHeight: 52, paddingHorizontal: S.l, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', gap: S.m };
  if (!onPress) return <View style={box} accessible={!right && !children && !selectable} accessibilityLabel={right || children || selectable ? undefined : label || [title, sub, value].filter(Boolean).join(', ')}>{body}</View>;
  const main = (
    <Pressable onPress={onPress} accessibilityRole={choice ? 'radio' : link ? 'link' : 'button'} accessibilityState={choice ? { checked: check } : open !== undefined ? { expanded: open } : undefined}
      accessibilityLabel={label || [title, sub, value].filter(Boolean).join(', ')} style={({ pressed }) => [box, action && !T.big ? { flex: 1 } : null, pressed && { backgroundColor: T.C.fill }]}>{body}</Pressable>
  );
  return action ? <View style={T.big ? { paddingBottom: S.m } : { flexDirection: 'row', alignItems: 'center', paddingRight: S.l }}>{main}{T.big ? <View style={{ paddingHorizontal: S.l }}>{action}</View> : action}</View> : main;
}

/** Amounts of an order, with an optional total. */
export function Sums({ rows, total }: { rows: { label: string; value: string; good?: boolean }[]; total?: { label: string; sen: number }; inset?: number }) {
  const line = (k: string, a: React.ReactNode, b: React.ReactNode) => <View key={k} accessible style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', columnGap: S.m }}>{a}{b}</View>;
  return (
    <View style={{ padding: S.l, gap: 10 }}>
      {rows.map(r => line(r.label, <Txt c={r.good ? 'ok' : 'label2'} style={{ flexShrink: 1 }}>{r.label}</Txt>, <Txt num c={r.good ? 'ok' : 'label'} w={r.good ? '600' : undefined}>{r.value}</Txt>))}
      {total ? line('total', <Txt s="headline">{total.label}</Txt>, <Money sen={total.sen} s="title3" w="700" />) : null}
    </View>
  );
}

/** Filter capsule. The chosen one is dark on light (light on dark), not red: red is for actions, prices and status. */
export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const T = useTheme();
  return (
    <Pressable onPress={() => { tap(); onPress(); }} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={label} hitSlop={{ top: 5, bottom: 5 }}
      style={({ pressed }) => [round(R.full), { minHeight: 36, paddingHorizontal: 14, paddingVertical: 6, justifyContent: 'center', backgroundColor: on ? T.C.inverse : pressed ? T.C.fill2 : T.C.fill }, T.contrast && { borderWidth: 1, borderColor: T.C.edge }]}>
      <Txt s="subhead" w={on ? '600' : '500'} c={on ? 'onInverse' : 'label'}>{label}</Txt>
    </Pressable>
  );
}

const TONES = { ok: ['ok', 'okSoft'], warn: ['warn', 'warnSoft'], red: ['accent', 'accentSoft'], gray: ['label2', 'fill'] } as const;
/** Small status label. The words carry the meaning, the colour only supports it. */
export function Tag({ label, tone = 'gray', icon }: { label: string; tone?: keyof typeof TONES; icon?: IconName }) {
  const T = useTheme(), [fg, bg] = TONES[tone];
  return (
    <View style={[round(T.big ? R.inner : R.full), { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 3, backgroundColor: T.C[bg] }]}>
      {icon ? <Icon name={icon} size={13} c={fg} w="semibold" /> : null}
      <Txt s="caption" w="600" c={fg}>{label}</Txt>
    </View>
  );
}

/** − value +  The value can also be typed, for large quantities. With min 0 the minus turns into a bin at 1. */
export function Stepper({ value, onChange, name, min = 1, max = 999 }: { value: number; onChange: (n: number) => void; name: string; min?: number; max?: number }) {
  const T = useTheme(), { t } = useApp();
  const [draft, setDraft] = useState<string | null>(null);
  const set = (n: number) => { const v = Math.max(min, Math.min(max, n)); if (v !== value) onChange(v); };
  const side = (icon: IconName, d: 1 | -1) => {
    const off = d < 0 ? value <= min : value >= max;
    return (
      <Press disabled={off} onPress={() => { tap(); setDraft(null); set(value + d); }} hitSlop={4} accessibilityLabel={`${t(icon === 'trash' ? 'remove' : d < 0 ? 'less' : 'moreQty')}: ${name}`} accessibilityState={{ disabled: off }} style={{ width: 40, minHeight: 40, alignItems: 'center', justifyContent: 'center', opacity: off ? 0.35 : 1 }}>
        <Icon name={icon} size={17} w="semibold" />
      </Press>
    );
  };
  return (
    <View style={[round(R.full), { flexDirection: 'row', alignItems: 'center', backgroundColor: T.C.fill }, T.contrast && { borderWidth: 1, borderColor: T.C.edge }]}>
      {side(min === 0 && value === 1 ? 'trash' : 'minus', -1)}
      <TextInput value={draft ?? String(value)} keyboardType="number-pad" inputMode="numeric" selectTextOnFocus maxLength={3} accessibilityLabel={t('qtyFor', { name })}
        onChangeText={x => { const d = x.replace(/\D/g, ''); setDraft(d); if (+d >= Math.max(1, min)) set(+d); }} onBlur={() => { if (draft === '0' && min === 0) set(0); setDraft(null); }}
        style={[{ minWidth: 34, width: 14 + 11 * Math.max(2, String(draft ?? value).length) * Math.min(T.scale, 1.8), textAlign: 'center', padding: 0, color: T.C.label, fontVariant: ['tabular-nums'], fontSize: type('headline').fontSize, fontWeight: '600' }, webInput]} />
      {side('plus', 1)}
    </View>
  );
}

// the browser's black focus box is replaced by a coloured label (Field) or the caret alone
export const webInput = WEB ? ({ outlineStyle: 'none' } as any) : null;

/** Form row: a label that stays visible above the text field. The whole row can be tapped. */
export function Field({ label, error, ref, ...p }: TextInputProps & { label: string; error?: boolean; ref?: React.Ref<InputRef>; inset?: number }) {
  const T = useTheme();
  const own = useRef<InputRef | null>(null);
  const [focus, setFocus] = useState(false);
  return (
    <Pressable accessible={false} tabIndex={-1} onPress={() => own.current?.focus()} style={{ minHeight: 60, paddingHorizontal: S.l, paddingVertical: 9, justifyContent: 'center' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
        {error ? <Icon name="warnFill" size={14} c="accent" /> : null}
        <Txt s="footnote" c={error || focus ? 'accent' : 'label2'}>{label}</Txt>
      </View>
      <TextInput accessibilityLabel={label} placeholderTextColor={T.C.label2} selectionColor={T.C.accent} cursorColor={T.C.accent} autoCorrect={false} {...p}
        ref={r => { own.current = r; if (typeof ref === 'function') ref(r); else if (ref) (ref as React.RefObject<InputRef | null>).current = r; }}
        onFocus={e => { setFocus(true); p.onFocus?.(e); }} onBlur={e => { setFocus(false); p.onBlur?.(e); }}
        style={[{ color: T.C.label, fontSize: type('body').fontSize, padding: 0, marginTop: 2, minHeight: 24 }, p.multiline && { minHeight: TYPE.body[1] * 2 * Math.min(T.scale, 2), textAlignVertical: 'top' }, webInput]} />
    </Pressable>
  );
}

/** A message on the page: what happened and what to do. */
export function Note({ text, tone = 'gray', icon = 'info', title, children, style }: { text?: string; title?: string; tone?: keyof typeof TONES; icon?: IconName; children?: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const T = useTheme(), [fg, bg] = TONES[tone];
  return (
    <View accessibilityLiveRegion={tone === 'red' ? 'assertive' : 'polite'} style={[round(R.tile), { flexDirection: 'row', gap: S.m, padding: S.l, backgroundColor: tone === 'gray' ? T.C.cell : T.C[bg], marginTop: S.l }, T.contrast && { borderWidth: 1, borderColor: T.C.edge }, style]}>
      <Icon name={icon} size={20} c={fg} />
      <View style={{ flex: 1, gap: 2 }}>
        {title ? <Txt s="headline">{title}</Txt> : null}
        {text ? <Txt s="subhead" c={title ? 'label2' : 'label'}>{text}</Txt> : null}
        {children}
      </View>
    </View>
  );
}

/** Empty or unavailable page: a sign, one sentence and the next step. */
export function Empty({ icon, title, text, action, onAction, busy }: { icon: IconName; title: string; text?: string; action?: string; onAction?: () => void; busy?: boolean }) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 72, paddingHorizontal: S.l, gap: S.s }}>
      <Icon name={icon} size={52} c="label2" w="regular" />
      <Txt s="title2" h center style={{ marginTop: S.s }}>{title}</Txt>
      {text ? <Txt s="body" c="label2" center>{text}</Txt> : null}
      {action ? <Button label={action} onPress={onAction} busy={busy} style={{ marginTop: S.l, minWidth: 200 }} /> : null}
    </View>
  );
}

/** Sideways rail that runs to the edges of the screen. */
export const rail = { style: { marginHorizontal: -S.l } as ViewStyle, contentContainerStyle: { paddingHorizontal: S.l, gap: S.m } as ViewStyle, horizontal: true, showsHorizontalScrollIndicator: false, decelerationRate: 'fast' as const };

export const styles = StyleSheet.create({ grow: { flex: 1 }, row: { flexDirection: 'row', alignItems: 'center' } });
