// Tab bar: A's translucent white bar, B's slanted red indicator and italic labels.
import React from 'react';
import { CAR_PICKER } from '../lib/features';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useApp } from '../lib/store';
import { C, head, sk, APPLE } from '../lib/theme';
import { Icon } from './Icon';
import { tap } from './UI';

const ICON: Record<string, string> = { index: 'home', parts: 'grid', garage: 'car', cart: 'bag', me: 'user' };
const LABEL: Record<string, 'tHome' | 'tParts' | 'tGarage' | 'tCart' | 'tMe'> = { index: 'tHome', parts: 'tParts', garage: 'tGarage', cart: 'tCart', me: 'tMe' };

export function TabBar({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { t, cart, biz } = useApp();
  const count = cart.reduce((a, l) => a + l.qty, 0);
  return (
    <View style={[s.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {state.routes.map((route, i) => {
        if (route.name === 'garage' && !biz && !CAR_PICKER) return null; // no car picker for customers for now
        const focused = i === state.index;
        const onPress = () => {
          const ev = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !ev.defaultPrevented) { tap(); navigateToTab(route.key); }
        };
        return (
          <Pressable key={route.key} onPress={onPress} style={s.tab} accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel={biz && route.name === 'garage' ? t('tCars') : t(LABEL[route.name] || 'tHome')}>
            {focused && !APPLE ? <View style={s.ind} /> : null}
            <Icon name={ICON[route.name] || 'grid'} size={25} color={focused ? C.red : C.faint} stroke={focused ? 1.9 : 1.6} />
            <Text style={[head(11.5, focused ? C.ink : C.faint, 0.8), { marginTop: 3 }]} numberOfLines={1}>{biz && route.name === 'garage' ? t('tCars') : t(LABEL[route.name] || 'tHome')}</Text>
            {route.name === 'cart' && count > 0 ? <View style={s.badge}><Text style={s.badgeT}>{count > 99 ? '99' : count}</Text></View> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: 'row', backgroundColor: Platform.OS === 'web' ? 'rgba(255,255,255,0.96)' : '#FFFFFF', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line, paddingTop: 8 },
  tab: { flex: 1, alignItems: 'center' },
  ind: { position: 'absolute', top: -8, width: 30, height: 3, backgroundColor: C.red, transform: sk('-20deg') },
  badge: { position: 'absolute', top: -4, left: '52%', minWidth: 18, height: 18, borderRadius: 9, backgroundColor: C.red, borderWidth: 1.5, borderColor: '#fff', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  badgeT: { color: '#fff', fontSize: 10.5, fontWeight: '700' },
});
