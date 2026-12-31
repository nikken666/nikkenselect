// A page with the system's own bars (iPhone, Android): title, buttons, search field, pull to refresh, sheet.
// The scroll view must stay the first child: that is how iOS shrinks the large title and scrolls to the top when the tab is tapped.
import React, { useEffect, useRef, useState } from 'react';
import { Platform, RefreshControl, ScrollView, View } from 'react-native';
import { router, Stack } from 'expo-router';
import type { SearchBarCommands } from 'react-native-screens';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../lib/store';
import { S, useTheme } from '../lib/theme';
import { Logo } from './Brand';
import { Icon, sfName, type IconName } from './Icon';
import { Txt } from './Txt';
import { Empty, Press } from './UI';

export type Action = { icon: IconName; label: string; onPress: () => void; /** number on the icon */ badge?: number; /** shows the label instead of the icon */ text?: boolean };
export type PageProps = {
  title: string;
  /** large title that shrinks when the page scrolls: only for the first page of a tab */ large?: boolean;
  /** logo instead of the title: only on Home */ logo?: boolean;
  /** first page of a tab */ tab?: boolean;
  /** opens as a sheet, with a close button */ sheet?: boolean;
  /** buttons at the end of the bar */ actions?: Action[];
  search?: { value: string; onChange: (s: string) => void; placeholder: string };
  onRefresh?: () => Promise<unknown>;
  /** called when the end of a long list comes near */ onEnd?: () => void;
  /** floating bar at the bottom */ bar?: React.ReactNode;
  children: React.ReactNode;
};

const IOS = Platform.OS === 'ios';
export const close = () => { if (router.canGoBack()) router.back(); else router.replace('/'); };

function BarButton({ a }: { a: Action }) {
  const T = useTheme();
  if (a.text) return <Press onPress={a.onPress} accessibilityLabel={a.label} style={{ minWidth: 48, height: 48, paddingHorizontal: S.s, alignItems: 'center', justifyContent: 'center' }}><Txt w="600" maxFontSizeMultiplier={1.3}>{a.label}</Txt></Press>;
  return (
    <Press onPress={a.onPress} accessibilityLabel={a.badge ? `${a.label}, ${a.badge}` : a.label} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={a.icon} size={24} fixed />
      {a.badge ? <View style={{ position: 'absolute', top: 5, right: 3, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, backgroundColor: T.C.accentFill, alignItems: 'center', justifyContent: 'center' }}><Txt s="caption2" w="700" color="#FFFFFF" allowFontScaling={false}>{a.badge > 99 ? '99+' : a.badge}</Txt></View> : null}
    </Press>
  );
}

export function Page({ title, large, logo, tab, sheet, actions = [], search, onRefresh, onEnd, bar, children }: PageProps) {
  const T = useTheme(), { t } = useApp(), insets = useSafeAreaInsets();
  const [busy, setBusy] = useState(false), [barH, setBarH] = useState(0);
  const field = useRef<SearchBarCommands>(null), searching = !!search;
  useEffect(() => { if (!IOS || !searching) return; const id = setTimeout(() => field.current?.focus(), 450); return () => clearTimeout(id); }, [searching]);
  const refresh = async () => { setBusy(true); await onRefresh?.(); setBusy(false); };
  // iPhone: the insets already include the tab bar. Android: tab pages end above the tab bar.
  const under = tab ? (IOS ? insets.bottom + S.s : S.m) : Math.max(insets.bottom, S.m);
  return (
    <>
      <Stack.Screen options={{
        title,
        ...(large ? { headerLargeTitleEnabled: true } : {}),
        ...(logo ? { headerTitle: () => <Logo height={26} />, headerTitleAlign: 'center' as const } : {}),
        ...(IOS ? {} : { headerRight: actions.length ? () => <View style={{ flexDirection: 'row' }}>{actions.map(a => <BarButton key={a.icon} a={a} />)}</View> : undefined }),
        ...(!IOS && sheet ? { headerLeft: () => <BarButton a={{ icon: 'close', label: t('close'), onPress: close }} /> } : {}),
        ...(search ? { headerSearchBarOptions: {
          ref: field as React.RefObject<SearchBarCommands>, placeholder: search.placeholder, autoFocus: true, hideWhenScrolling: false, obscureBackground: false, autoCapitalize: 'none' as const, cancelButtonText: t('cancel'),
          onChangeText: (e: { nativeEvent: { text: string } }) => search.onChange(e.nativeEvent.text), tintColor: T.C.accent, textColor: T.C.label, hintTextColor: T.C.label2, headerIconColor: T.C.label,
        } } : {}),
      }} />
      {IOS && sheet ? <Stack.Toolbar placement="left"><Stack.Toolbar.Button icon="xmark" accessibilityLabel={t('close')} onPress={close} /></Stack.Toolbar> : null}
      {IOS && actions.length ? (
        <Stack.Toolbar placement="right">
          {actions.map(a => a.text ? <Stack.Toolbar.Button key={a.icon} onPress={a.onPress}>{a.label}</Stack.Toolbar.Button> : (
            <Stack.Toolbar.Button key={a.icon} accessibilityLabel={a.badge ? `${a.label}, ${a.badge}` : a.label} onPress={a.onPress}>
              <Stack.Toolbar.Icon sf={sfName(a.icon) || 'ellipsis'} />
              <Stack.Toolbar.Label>{a.label}</Stack.Toolbar.Label>
              {a.badge ? <Stack.Toolbar.Badge style={{ backgroundColor: T.C.accentFill, color: '#FFFFFF' }}>{a.badge > 99 ? '99+' : String(a.badge)}</Stack.Toolbar.Badge> : null}
            </Stack.Toolbar.Button>
          ))}
        </Stack.Toolbar>
      ) : null}
      <ScrollView contentInsetAdjustmentBehavior="automatic" automaticallyAdjustKeyboardInsets keyboardDismissMode={IOS ? 'interactive' : 'on-drag'} keyboardShouldPersistTaps="handled" scrollEventThrottle={100}
        onScroll={onEnd ? ({ nativeEvent: e }) => { if (e.contentOffset.y + e.layoutMeasurement.height > e.contentSize.height - 900) onEnd(); } : undefined}
        style={{ flex: 1, backgroundColor: T.C.bg }}
        contentContainerStyle={{ paddingHorizontal: S.l, paddingTop: S.s, paddingBottom: S.xxxl + (bar ? barH + S.l : 0) + (IOS || tab ? 0 : insets.bottom) }}
        refreshControl={onRefresh ? <RefreshControl refreshing={busy} onRefresh={refresh} tintColor={T.C.label2} colors={[T.hex.accentFill]} progressBackgroundColor={T.C.cell} /> : undefined}>
        {children}
      </ScrollView>
      {bar ? <View pointerEvents="box-none" onLayout={e => setBarH(e.nativeEvent.layout.height)} style={{ position: 'absolute', left: S.l, right: S.l, bottom: under }}>{bar}</View> : null}
    </>
  );
}

/** Shows a spinner, or what to do when the shop cannot be reached, until the catalogue is there. */
export function NeedsCatalog({ children, ...page }: Omit<PageProps, 'children'> & { children: React.ReactNode }) {
  const { catalog } = useApp();
  return catalog ? <>{children}</> : <Page {...page}><Waiting /></Page>;
}
export function Waiting() {
  const { loadError, reload, t } = useApp(), [busy, setBusy] = useState(false);
  return <Empty icon={loadError ? 'offline' : 'clock'} title={t(loadError ? 'offlineTitle' : 'loading')} text={loadError ? t('offlineText') : undefined}
    action={loadError ? t('retry') : undefined} busy={busy} onAction={async () => { setBusy(true); await reload(); setBusy(false); }} />;
}
