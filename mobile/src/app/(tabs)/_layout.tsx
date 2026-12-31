// iPhone and Android: the system's own tab bar (Liquid Glass on iOS 26, Material on Android). The browser preview has _layout.web.tsx.
import React from 'react';
import { NativeTabs } from 'expo-router/native-tabs';
import { CAR_PICKER } from '../../lib/features';
import { useApp } from '../../lib/store';
import { useTheme } from '../../lib/theme';

export default function TabsLayout() {
  const { t, biz, cart } = useApp(), { C } = useTheme();
  const count = cart.reduce((a, l) => a + l.qty, 0);
  const { Trigger } = NativeTabs;
  return (
    <NativeTabs tintColor={C.accent} badgeBackgroundColor={C.accentFill} badgeTextColor="#FFFFFF" minimizeBehavior="onScrollDown" labelVisibilityMode="labeled">
      <Trigger name="(home)"><Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" /><Trigger.Label>{t('tHome')}</Trigger.Label></Trigger>
      <Trigger name="parts"><Trigger.Icon sf={{ default: 'square.grid.2x2', selected: 'square.grid.2x2.fill' }} md="grid_view" /><Trigger.Label>{t('tParts')}</Trigger.Label></Trigger>
      <Trigger name="garage" hidden={!biz && !CAR_PICKER}><Trigger.Icon sf={{ default: 'car', selected: 'car.fill' }} md="directions_car" /><Trigger.Label>{t(biz ? 'tCars' : 'tGarage')}</Trigger.Label></Trigger>
      <Trigger name="cart"><Trigger.Icon sf={{ default: 'bag', selected: 'bag.fill' }} md="shopping_bag" /><Trigger.Label>{t('tCart')}</Trigger.Label><Trigger.Badge hidden={!count}>{count > 99 ? '99+' : String(count)}</Trigger.Badge></Trigger>
      <Trigger name="me"><Trigger.Icon sf={{ default: 'person.crop.circle', selected: 'person.crop.circle.fill' }} md="account_circle" /><Trigger.Label>{t('tMe')}</Trigger.Label></Trigger>
    </NativeTabs>
  );
}
