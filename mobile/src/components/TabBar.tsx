// Tab bar of the browser preview: a floating glass capsule like the one of iOS 26. The phone apps use the system's tab bar.
import React from 'react';
import { Pressable, View } from 'react-native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { CAR_PICKER } from '../lib/features';
import { useApp } from '../lib/store';
import { R, round, S, useTheme } from '../lib/theme';
import { Glass } from './Glass';
import { Icon, type IconName } from './Icon';
import { Txt } from './Txt';

export const TAB_H = 62;
export const tabGap = (inset: number) => Math.max(inset - 8, S.m);

const TABS: Record<string, { icon: IconName; label: 'tHome' | 'tParts' | 'tGarage' | 'tCart' | 'tMe' }> = {
  '(home)': { icon: 'home', label: 'tHome' }, parts: { icon: 'grid', label: 'tParts' }, garage: { icon: 'car', label: 'tGarage' }, cart: { icon: 'bag', label: 'tCart' }, me: { icon: 'user', label: 'tMe' },
};

export function TabBar({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const T = useTheme(), { t, cart, biz } = useApp();
  const count = cart.reduce((a, l) => a + l.qty, 0);
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: S.xl, right: S.xl, bottom: tabGap(insets.bottom), alignItems: 'center' }}>
      <Glass radius={TAB_H / 2} style={{ width: '100%', maxWidth: 420, height: TAB_H, flexDirection: 'row', padding: 4 }}>
        {state.routes.map((route, i) => {
          const tab = TABS[route.name];
          if (!tab || (route.name === 'garage' && !biz && !CAR_PICKER)) return null; // no car picker for customers for now
          const on = i === state.index, label = biz && route.name === 'garage' ? t('tCars') : t(tab.label), n = route.name === 'cart' ? count : 0;
          const press = () => { const ev = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true }); if (!on && !ev.defaultPrevented) navigateToTab(route.key); };
          return (
            <Pressable key={route.key} onPress={press} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={n ? `${label}, ${n}` : label}
              style={({ pressed }) => [round(R.full), { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 1, opacity: pressed ? 0.6 : 1 }, on && { backgroundColor: T.C.fill }]}>
              <View>
                <Icon name={tab.icon} size={25} c={on ? 'accent' : 'label'} fill={on} fixed />
                {n ? <View style={{ position: 'absolute', top: -5, left: 15, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, backgroundColor: T.C.accentFill, alignItems: 'center', justifyContent: 'center' }}><Txt s="caption2" w="700" color="#FFFFFF" num style={{ fontSize: 11, lineHeight: 13 }}>{n > 99 ? '99+' : n}</Txt></View> : null}
              </View>
              <Txt s="caption2" w="600" numberOfLines={1} style={{ fontSize: 11, lineHeight: 13 }}>{label}</Txt>
            </Pressable>
          );
        })}
      </Glass>
    </View>
  );
}
