// The same page for the browser preview, where the system's bars do not exist: a clear bar with floating glass buttons,
// a title that shrinks into the bar, content that fades out under the bar, and a sheet that slides up.
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, TextInput, View, type ViewStyle } from 'react-native';
import { router, Stack, useScrollToTop } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../lib/store';
import { R, round, S, SheetLook, type, useTheme } from '../lib/theme';
import { Logo } from './Brand';
import { Glass } from './Glass';
import { Icon } from './Icon';
import type { Action, PageProps } from './Page';
import { TAB_H, tabGap } from './TabBar';
import { Txt } from './Txt';
import { Empty, Press, webInput } from './UI';

export type { Action, PageProps };
export const close = () => { if (router.canGoBack()) router.back(); else router.replace('/'); };
const W = 680; // text and lists stay this narrow in a wide window

/** One or more bar buttons in one glass capsule. */
function BarButtons({ items }: { items: Action[] }) {
  const T = useTheme();
  return (
    <Glass radius={22} style={{ flexDirection: 'row', height: 44 }}>
      {items.map(a => a.text ? <Press key={a.icon} onPress={a.onPress} accessibilityLabel={a.label} style={{ minWidth: 44, height: 44, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' }}><Txt w="600" maxFontSizeMultiplier={1.2}>{a.label}</Txt></Press> : (
        <Press key={a.icon} onPress={a.onPress} accessibilityLabel={a.badge ? `${a.label}, ${a.badge}` : a.label} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={a.icon} size={22} fixed />
          {a.badge ? <View style={{ position: 'absolute', top: 3, right: 1, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, backgroundColor: T.C.accentFill, alignItems: 'center', justifyContent: 'center' }}><Txt s="caption2" w="700" color="#FFFFFF" allowFontScaling={false}>{a.badge > 99 ? '99+' : a.badge}</Txt></View> : null}
        </Press>
      ))}
    </Glass>
  );
}

/** Content fades out under a floating bar. Solid, with a line, for Reduce Transparency and Increase Contrast. */
function Edge({ height, at, on = true }: { height: number; at: 'top' | 'bottom'; on?: boolean }) {
  const { hex, opaque, contrast, still } = useTheme();
  const flat = opaque || contrast, to = at === 'top' ? 'to bottom' : 'to top';
  const look = flat ? { backgroundColor: hex.bg, height: height - 14, [at === 'top' ? 'borderBottomWidth' : 'borderTopWidth']: at === 'top' ? 1 : 0, borderColor: contrast ? hex.edge : hex.sep }
    : { height, backgroundImage: `linear-gradient(${to}, ${hex.bg}F5 0%, ${hex.bg}D9 55%, ${hex.bg}00 100%)`, backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', maskImage: `linear-gradient(${to}, #000 60%, transparent)`, WebkitMaskImage: `linear-gradient(${to}, #000 60%, transparent)` };
  return <View pointerEvents="none" style={[{ position: 'absolute', left: 0, right: 0, [at]: 0, opacity: on ? 1 : 0, transitionProperty: 'opacity', transitionDuration: still ? '0s' : '0.2s' } as ViewStyle, look as ViewStyle]} />;
}

function Frame({ title, large, logo, tab, sheet, actions = [], search, onEnd, bar, children }: PageProps) {
  const T = useTheme(), { t } = useApp(), insets = useSafeAreaInsets();
  const scroller = useRef<React.ComponentRef<typeof ScrollView>>(null);
  useScrollToTop(scroller as Parameters<typeof useScrollToTop>[0]);
  const [at, setAt] = useState(0), [barH, setBarH] = useState(0); // 0 = top of the page, 1 = scrolled, 2 = the large title has gone
  const top = sheet ? 0 : insets.top, head = top + 60 + (search ? 52 : 0);
  const under = tab ? tabGap(insets.bottom) + TAB_H + S.s : Math.max(insets.bottom, S.m);
  const ease = { transitionProperty: 'opacity', transitionDuration: T.still ? '0s' : '0.2s' } as unknown as ViewStyle;
  const titled = !logo && (!large || at === 2);
  return (
    <View style={{ flex: 1, backgroundColor: T.C.bg }}>
      <ScrollView ref={scroller} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" onScroll={({ nativeEvent: e }) => { const y = e.contentOffset.y; if (onEnd && y + e.layoutMeasurement.height > e.contentSize.height - 900) onEnd(); const n = y > 40 ? 2 : y > 6 ? 1 : 0; if (n !== at) setAt(n); }}
        contentContainerStyle={{ paddingTop: large ? top + 8 : head, paddingBottom: under + S.xxl + (bar ? barH + S.l : 0) }}>
        <View style={{ width: '100%', maxWidth: W, alignSelf: 'center', paddingHorizontal: S.l }}>
          {large ? <View style={{ minHeight: 44, justifyContent: 'center', paddingRight: actions.length ? actions.length * 44 + S.m : 0, marginBottom: S.s }}><Txt s="large" h>{title}</Txt></View> : null}
          {children}
        </View>
      </ScrollView>
      <Edge at="top" height={head + 14} on={at > 0} />
      {tab || bar ? <Edge at="bottom" height={under + (bar ? barH : 0) + 6} /> : null}
      <View pointerEvents="box-none" style={{ position: 'absolute', top: top + 8, left: 0, right: 0, alignItems: 'center' }}>
        <View pointerEvents="box-none" style={{ width: '100%', maxWidth: W, paddingHorizontal: S.l }}>
          <View pointerEvents="box-none" style={{ height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View pointerEvents="none" style={[{ position: 'absolute', left: 52, right: Math.max(52, actions.length * 44 + 8), top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', opacity: titled || logo ? 1 : 0 }, ease]}>
              {logo ? <Logo height={28} /> : <Txt s="headline" h={!large} numberOfLines={1} maxFontSizeMultiplier={1.2} aria-hidden={large}>{title}</Txt>}
            </View>
            {tab ? <View /> : <BarButtons items={[sheet ? { icon: 'close', label: t('close'), onPress: close } : { icon: 'back', label: t('back'), onPress: close }]} />}
            {actions.length ? <BarButtons items={actions} /> : <View />}
          </View>
          {search ? (
            <View style={[round(R.full), { marginTop: 8, height: 44, flexDirection: 'row', alignItems: 'center', gap: S.s, paddingHorizontal: 14, backgroundColor: T.dark ? T.C.inset : T.C.cell }, T.contrast && { borderWidth: 1, borderColor: T.C.edge }]}>
              <Icon name="search" size={19} c="label2" fixed />
              <TextInput value={search.value} onChangeText={search.onChange} placeholder={search.placeholder} placeholderTextColor={T.C.label2} selectionColor={T.C.accent} autoFocus autoCapitalize="none" autoCorrect={false} accessibilityLabel={search.placeholder} returnKeyType="search"
                style={[{ flex: 1, height: 44, color: T.C.label, fontSize: type('body').fontSize }, webInput]} />
              {search.value ? <Press onPress={() => search.onChange('')} accessibilityLabel={t('clear')} hitSlop={10}><Icon name="clearFill" size={19} c="label2" fixed /></Press> : null}
            </View>
          ) : null}
        </View>
      </View>
      {bar ? <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: under, alignItems: 'center' }}><View pointerEvents="box-none" onLayout={e => setBarH(e.nativeEvent.layout.height)} style={{ width: '100%', maxWidth: W, paddingHorizontal: S.l }}>{bar}</View></View> : null}
    </View>
  );
}

export function Page(p: PageProps) {
  const T = useTheme(), { t } = useApp(), insets = useSafeAreaInsets();
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!p.sheet) return;
    const f = requestAnimationFrame(() => setShown(true));
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', esc);
    return () => { cancelAnimationFrame(f); window.removeEventListener('keydown', esc); };
  }, [p.sheet]);
  if (!p.sheet) return <><Stack.Screen options={{ title: p.title }} /><Frame {...p} /></>;
  const move = { transitionProperty: 'transform, opacity', transitionDuration: T.still ? '0s' : '0.34s', transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' } as unknown as ViewStyle;
  return (
    <View style={{ flex: 1, justifyContent: 'flex-end', alignItems: 'center' }}>
      <Stack.Screen options={{ title: p.title }} />
      <Pressable onPress={close} accessibilityLabel={t('close')} tabIndex={-1} style={[{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: `rgba(0,0,0,${T.dark ? 0.55 : 0.32})`, opacity: shown ? 1 : 0, cursor: 'auto' }, move]} />
      <View role="dialog" aria-modal aria-label={p.title} style={[{ width: '100%', maxWidth: 600, flex: 1, marginTop: insets.top + 12, borderTopLeftRadius: 34, borderTopRightRadius: 34, borderCurve: 'continuous', overflow: 'hidden', transform: [{ translateY: shown || T.still ? 0 : 60 }], opacity: shown ? 1 : 0 }, move, T.contrast && { borderWidth: 1, borderColor: T.C.edge }]}>
        <SheetLook><Frame {...p} /></SheetLook>
      </View>
    </View>
  );
}

export function NeedsCatalog({ children, ...page }: Omit<PageProps, 'children'> & { children: React.ReactNode }) {
  const { catalog } = useApp();
  return catalog ? <>{children}</> : <Page {...page}><Waiting /></Page>;
}
export function Waiting() {
  const { loadError, reload, t } = useApp(), T = useTheme(), [busy, setBusy] = useState(false);
  if (!loadError) return <View style={{ paddingVertical: 120, alignItems: 'center', gap: S.m }}><ActivityIndicator color={T.C.label2} /><Txt s="subhead" c="label2">{t('loading')}</Txt></View>;
  return <Empty icon="offline" title={t('offlineTitle')} text={t('offlineText')} action={t('retry')} busy={busy} onAction={async () => { setBusy(true); await reload(); setBusy(false); }} />;
}
